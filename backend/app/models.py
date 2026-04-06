from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, UTC
from enum import Enum
from typing import Any
from uuid import uuid4


class AgentName(str, Enum):
    MANAGER = "manager"
    LEAD_QUALIFIER = "lead_qualifier"
    OFFER_BUILDER = "offer_builder"
    REVIEWER = "reviewer"
    DESIGN_DIRECTOR = "design_director"


class AgentStatus(str, Enum):
    IDLE = "idle"
    MOVING = "moving"
    MEETING = "meeting"
    WORKING = "working"
    REVIEWING = "reviewing"
    COMPLETED = "completed"
    FAILED = "failed"


class TaskStatus(str, Enum):
    CREATED = "created"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"


def utc_now_iso() -> str:
    return datetime.now(UTC).isoformat()


@dataclass(slots=True)
class Task:
    id: str
    title: str
    details: str
    status: TaskStatus
    created_at: str
    updated_at: str

    @classmethod
    def new(cls, title: str, details: str) -> "Task":
        now = utc_now_iso()
        return cls(
            id=str(uuid4()),
            title=title,
            details=details,
            status=TaskStatus.CREATED,
            created_at=now,
            updated_at=now,
        )


@dataclass(slots=True)
class Event:
    type: str
    task_id: str
    timestamp: str
    payload: dict[str, Any]
