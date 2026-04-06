from __future__ import annotations

import asyncio
import json
import logging
from dataclasses import dataclass
from typing import Any

from . import database
from .agent_prompts import (
    MANAGER_PROMPT,
    OFFER_BUILDER_PROMPT,
    QUALIFIER_PROMPT,
    REVIEWER_PROMPT,
    build_design_director_prompt,
)
from .design_config import infer_archetype_hint, normalize_design_director
from .design_service import run_layout_generation
from .llm import run_json_agent
from .models import AgentName, AgentStatus, Event, Task, TaskStatus, utc_now_iso
from .realtime import ConnectionManager


@dataclass(slots=True)
class AgentRuntimeState:
    status: AgentStatus
    current_zone: str
    updated_at: str


class WorkflowOrchestrator:
    """Executes task workflow across office agents."""

    def __init__(self, manager: ConnectionManager) -> None:
        self.manager = manager
        now = utc_now_iso()
        self.agent_states: dict[AgentName, AgentRuntimeState] = {
            AgentName.MANAGER: AgentRuntimeState(AgentStatus.IDLE, "desk_manager", now),
            AgentName.LEAD_QUALIFIER: AgentRuntimeState(
                AgentStatus.IDLE, "desk_qualifier", now
            ),
            AgentName.OFFER_BUILDER: AgentRuntimeState(
                AgentStatus.IDLE, "desk_builder", now
            ),
            AgentName.REVIEWER: AgentRuntimeState(AgentStatus.IDLE, "desk_reviewer", now),
            AgentName.DESIGN_DIRECTOR: AgentRuntimeState(
                AgentStatus.IDLE, "desk_design_director", now
            ),
        }

    async def create_task(self, title: str, details: str) -> Task:
        task = Task.new(title=title, details=details)
        database.insert_task(task)
        await self._emit(
            Event(
                type="task_created",
                task_id=task.id,
                timestamp=utc_now_iso(),
                payload={
                    "title": task.title,
                    "details": task.details,
                    "task_status": task.status.value,
                },
            )
        )
        asyncio.create_task(self._run_workflow(task))
        return task

    def get_agent_snapshots(self) -> list[dict]:
        return [
            {
                "name": name.value,
                "status": state.status.value,
                "current_zone": state.current_zone,
                "updated_at": state.updated_at,
            }
            for name, state in self.agent_states.items()
        ]

    async def _run_workflow(self, task: Task) -> None:
        try:
            manager_output = await self._phase_assign_manager(task)
            qualifier_output = await self._phase_qualify(task, manager_output)
            offer_builder_output = await self._phase_build_offer(
                task, manager_output, qualifier_output
            )
            reviewer_output = await self._phase_review(
                task, manager_output, qualifier_output, offer_builder_output
            )
            await self._phase_design_director(
                task, manager_output, qualifier_output, offer_builder_output, reviewer_output
            )
            await self._phase_design_layout(task)
            await self._complete_task(task)
        except Exception as exc:
            await self._fail_task(task, str(exc))

    async def _phase_assign_manager(self, task: Task) -> dict[str, Any]:
        await self._set_task_status(task.id, TaskStatus.IN_PROGRESS)
        await self._emit(
            Event(
                type="agent_assigned",
                task_id=task.id,
                timestamp=utc_now_iso(),
                payload={"agent": AgentName.MANAGER.value, "role": "orchestrator"},
            )
        )
        await self._move_agent(task.id, AgentName.MANAGER, "meeting_room")
        await self._set_agent_status(task.id, AgentName.MANAGER, AgentStatus.MEETING)
        await self._log(task.id, "Manager triages new lead request in meeting room.")
        manager_output = await asyncio.to_thread(
            run_json_agent,
            MANAGER_PROMPT,
            self._build_agent_user_prompt(
                task,
                agent_name="manager",
                context={"task_title": task.title, "task_details": task.details},
            ),
        )
        self._save_agent_output(task.id, "manager", manager_output)
        await asyncio.sleep(1.2)
        await self._move_agent(task.id, AgentName.MANAGER, "desk_manager")
        await self._set_agent_status(task.id, AgentName.MANAGER, AgentStatus.IDLE)
        return manager_output

    async def _phase_qualify(
        self, task: Task, manager_output: dict[str, Any]
    ) -> dict[str, Any]:
        await self._emit(
            Event(
                type="agent_assigned",
                task_id=task.id,
                timestamp=utc_now_iso(),
                payload={
                    "agent": AgentName.LEAD_QUALIFIER.value,
                    "role": "lead qualification",
                },
            )
        )
        await self._move_agent(task.id, AgentName.LEAD_QUALIFIER, "desk_qualifier")
        await self._set_agent_status(task.id, AgentName.LEAD_QUALIFIER, AgentStatus.WORKING)
        await self._log(task.id, "Lead Qualifier enriches and verifies requirements.")
        qualifier_output = await asyncio.to_thread(
            run_json_agent,
            QUALIFIER_PROMPT,
            self._build_agent_user_prompt(
                task,
                agent_name="qualifier",
                context={
                    "task_title": task.title,
                    "task_details": task.details,
                    "manager_output": manager_output,
                },
            ),
        )
        self._save_agent_output(task.id, "qualifier", qualifier_output)
        await asyncio.sleep(1.8)
        await self._set_agent_status(task.id, AgentName.LEAD_QUALIFIER, AgentStatus.COMPLETED)
        await asyncio.sleep(0.4)
        await self._set_agent_status(task.id, AgentName.LEAD_QUALIFIER, AgentStatus.IDLE)
        return qualifier_output

    async def _phase_build_offer(
        self,
        task: Task,
        manager_output: dict[str, Any],
        qualifier_output: dict[str, Any],
    ) -> dict[str, Any]:
        await self._emit(
            Event(
                type="agent_assigned",
                task_id=task.id,
                timestamp=utc_now_iso(),
                payload={"agent": AgentName.OFFER_BUILDER.value, "role": "offer building"},
            )
        )
        await self._move_agent(task.id, AgentName.OFFER_BUILDER, "meeting_room")
        await self._set_agent_status(task.id, AgentName.OFFER_BUILDER, AgentStatus.WORKING)
        await self._log(task.id, "Offer Builder creates pricing and deliverable scope.")
        offer_builder_output = await asyncio.to_thread(
            run_json_agent,
            OFFER_BUILDER_PROMPT,
            self._build_agent_user_prompt(
                task,
                agent_name="offer_builder",
                context={
                    "task_title": task.title,
                    "task_details": task.details,
                    "manager_output": manager_output,
                    "qualifier_output": qualifier_output,
                },
            ),
        )
        self._save_agent_output(task.id, "offer_builder", offer_builder_output)
        await asyncio.sleep(2.0)
        await self._move_agent(task.id, AgentName.OFFER_BUILDER, "desk_builder")
        await self._set_agent_status(task.id, AgentName.OFFER_BUILDER, AgentStatus.COMPLETED)
        await asyncio.sleep(0.4)
        await self._set_agent_status(task.id, AgentName.OFFER_BUILDER, AgentStatus.IDLE)
        return offer_builder_output

    async def _phase_review(
        self,
        task: Task,
        manager_output: dict[str, Any],
        qualifier_output: dict[str, Any],
        offer_builder_output: dict[str, Any],
    ) -> dict[str, Any]:
        await self._emit(
            Event(
                type="agent_assigned",
                task_id=task.id,
                timestamp=utc_now_iso(),
                payload={"agent": AgentName.REVIEWER.value, "role": "quality review"},
            )
        )
        await self._move_agent(task.id, AgentName.REVIEWER, "desk_reviewer")
        await self._set_agent_status(task.id, AgentName.REVIEWER, AgentStatus.REVIEWING)
        await self._log(task.id, "Reviewer validates proposal consistency and risk.")
        reviewer_output = await asyncio.to_thread(
            run_json_agent,
            REVIEWER_PROMPT,
            self._build_agent_user_prompt(
                task,
                agent_name="reviewer",
                context={
                    "task_title": task.title,
                    "task_details": task.details,
                    "manager_output": manager_output,
                    "qualifier_output": qualifier_output,
                    "offer_builder_output": offer_builder_output,
                },
            ),
        )
        self._save_agent_output(task.id, "reviewer", reviewer_output)
        await asyncio.sleep(1.6)
        await self._set_agent_status(task.id, AgentName.REVIEWER, AgentStatus.COMPLETED)
        await asyncio.sleep(0.4)
        await self._set_agent_status(task.id, AgentName.REVIEWER, AgentStatus.IDLE)
        return reviewer_output

    async def _phase_design_director(
        self,
        task: Task,
        manager_output: dict[str, Any],
        qualifier_output: dict[str, Any],
        offer_builder_output: dict[str, Any],
        reviewer_output: dict[str, Any],
    ) -> None:
        await self._emit(
            Event(
                type="agent_assigned",
                task_id=task.id,
                timestamp=utc_now_iso(),
                payload={
                    "agent": AgentName.DESIGN_DIRECTOR.value,
                    "role": "design direction",
                },
            )
        )
        await self._move_agent(task.id, AgentName.DESIGN_DIRECTOR, "meeting_room")
        await self._set_agent_status(task.id, AgentName.DESIGN_DIRECTOR, AgentStatus.WORKING)
        await self._log(task.id, "Design Director selects design direction.")
        archetype_hint = infer_archetype_hint(task.title, task.details)
        prompt = build_design_director_prompt(archetype_hint=archetype_hint)
        user_prompt = self._build_agent_user_prompt(
            task,
            agent_name="design_director",
            context={
                "manager_output": manager_output,
                "qualifier_output": qualifier_output,
                "offer_builder_output": offer_builder_output,
                "reviewer_output": reviewer_output,
            },
        )
        raw = await asyncio.to_thread(run_json_agent, prompt, user_prompt)
        design_director_output = normalize_design_director(raw)
        self._save_agent_output(task.id, "design_director", design_director_output)
        await asyncio.sleep(1.2)
        await self._set_agent_status(
            task.id, AgentName.DESIGN_DIRECTOR, AgentStatus.COMPLETED
        )
        await asyncio.sleep(0.4)
        await self._move_agent(task.id, AgentName.DESIGN_DIRECTOR, "desk_design_director")
        await self._set_agent_status(task.id, AgentName.DESIGN_DIRECTOR, AgentStatus.IDLE)

    async def _phase_design_layout(self, task: Task) -> None:
        """Auto-generate design layout after design_director. Saves to design_layout_builder."""
        await self._log(task.id, "Design layout generation started.")
        try:
            await run_layout_generation(task.id)
            await self._log(task.id, "Design layout saved and linked to task.")
        except Exception as exc:
            logging.getLogger("aionex.orchestrator").exception(
                "[orchestrator] design layout generation failed task_id=%s", task.id[:8]
            )
            raise

    async def _complete_task(self, task: Task) -> None:
        await self._set_task_status(task.id, TaskStatus.COMPLETED)
        await self._emit(
            Event(
                type="task_completed",
                task_id=task.id,
                timestamp=utc_now_iso(),
                payload={"result": "Workflow completed successfully"},
            )
        )

    async def _fail_task(self, task: Task, reason: str) -> None:
        await self._set_task_status(task.id, TaskStatus.FAILED)
        await self._emit(
            Event(
                type="task_failed",
                task_id=task.id,
                timestamp=utc_now_iso(),
                payload={"reason": reason},
            )
        )

    async def _set_task_status(self, task_id: str, status: TaskStatus) -> None:
        now = utc_now_iso()
        database.update_task_status(task_id, status=status, updated_at=now)
        await self._emit(
            Event(
                type="task_log",
                task_id=task_id,
                timestamp=now,
                payload={"message": f"Task status changed to {status.value}."},
            )
        )

    async def _move_agent(self, task_id: str, agent: AgentName, zone: str) -> None:
        now = utc_now_iso()
        self.agent_states[agent] = AgentRuntimeState(AgentStatus.MOVING, zone, now)
        await self._emit(
            Event(
                type="agent_moving",
                task_id=task_id,
                timestamp=now,
                payload={"agent": agent.value, "to_zone": zone},
            )
        )
        await self._set_agent_status(task_id, agent, AgentStatus.MOVING)
        await asyncio.sleep(0.8)

    async def _set_agent_status(
        self, task_id: str, agent: AgentName, status: AgentStatus
    ) -> None:
        current = self.agent_states[agent]
        now = utc_now_iso()
        self.agent_states[agent] = AgentRuntimeState(status, current.current_zone, now)
        await self._emit(
            Event(
                type="agent_status_changed",
                task_id=task_id,
                timestamp=now,
                payload={
                    "agent": agent.value,
                    "status": status.value,
                    "current_zone": current.current_zone,
                    "updated_at": now,
                },
            )
        )

    async def _log(self, task_id: str, message: str) -> None:
        await self._emit(
            Event(
                type="task_log",
                task_id=task_id,
                timestamp=utc_now_iso(),
                payload={"message": message},
            )
        )

    async def _emit(self, event: Event) -> None:
        database.add_event(
            task_id=event.task_id,
            event_type=event.type,
            timestamp=event.timestamp,
            payload_json=json.dumps(event.payload),
        )
        await self.manager.broadcast(
            {
                "type": event.type,
                "task_id": event.task_id,
                "timestamp": event.timestamp,
                "payload": event.payload,
            }
        )

    def _save_agent_output(
        self, task_id: str, agent_name: str, output: dict[str, object]
    ) -> None:
        database.save_agent_output(task_id=task_id, agent_name=agent_name, output=output)

    def _build_agent_user_prompt(
        self, task: Task, agent_name: str, context: dict[str, Any]
    ) -> str:
        return json.dumps(
            {
                "task_id": task.id,
                "task_title": task.title,
                "task_details": task.details,
                "agent": agent_name,
                "context": context,
            },
            indent=2,
        )
