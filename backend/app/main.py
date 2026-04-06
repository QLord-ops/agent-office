from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager
import json
import logging
from typing import Any

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from . import database
from .agent_prompts import (
    DESIGN_BRIEF_AGENT_PROMPT,
    PROPOSAL_WRITER_PROMPT,
)
from .llm import run_json_agent
from .orchestrator import WorkflowOrchestrator
from .schemas import (
    ClientProposalResponse,
    DesignBriefResponse,
    DesignLayoutResponse,
    TaskCreateRequest,
    TaskDetailResponse,
    TaskResponse,
)
from .realtime import ConnectionManager

manager = ConnectionManager()
orchestrator = WorkflowOrchestrator(manager=manager)
logger = logging.getLogger("aionex.api")


@asynccontextmanager
async def lifespan(_: FastAPI):
    database.init_db()
    yield


app = FastAPI(title="Aionex AI Office API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/agents")
async def list_agents() -> dict[str, list[dict]]:
    return {"agents": orchestrator.get_agent_snapshots()}


@app.get("/tasks/history")
async def task_history(limit: int = 25) -> dict[str, list[dict]]:
    return {"tasks": database.list_tasks(limit=limit)}


@app.post("/tasks/{task_id}/design", response_model=DesignLayoutResponse)
async def generate_design_prompt(task_id: str) -> DesignLayoutResponse:
    from .design_service import run_layout_generation

    task = database.get_task(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")

    outputs = database.get_task_outputs(task_id)
    qualifier = outputs.get("qualifier", {}) or outputs.get("lead_qualifier", {})
    offer_builder = outputs.get("offer_builder", {})
    reviewer = outputs.get("reviewer", {})

    validated_requirements = qualifier.get("validated_requirements", [])
    deliverables = offer_builder.get("deliverables", [])
    final_recommendation = reviewer.get("final_recommendation", "")

    if (
        not isinstance(validated_requirements, list)
        or not isinstance(deliverables, list)
        or not isinstance(final_recommendation, str)
        or not final_recommendation.strip()
    ):
        raise HTTPException(
            status_code=400,
            detail="Task outputs are incomplete for design prompt generation.",
        )

    try:
        design_layout = await run_layout_generation(task_id)
        return DesignLayoutResponse(design_layout=design_layout)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e


@app.get("/tasks/{task_id}", response_model=TaskDetailResponse)
async def get_task(task_id: str) -> TaskDetailResponse:
    task = database.get_task(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")

    outputs = database.get_task_outputs(task_id)
    return TaskDetailResponse(
        task=TaskResponse(
            id=task["id"],
            title=task["title"],
            details=task["details"],
            status=task["status"],
            created_at=task["created_at"],
            updated_at=task["updated_at"],
        ),
        outputs=outputs,
    )


@app.post("/tasks/{task_id}/proposal", response_model=ClientProposalResponse)
async def generate_task_proposal(task_id: str) -> ClientProposalResponse:
    task = database.get_task(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")

    outputs = database.get_task_outputs(task_id)
    qualifier = outputs.get("qualifier", {})
    offer_builder = outputs.get("offer_builder", {})
    reviewer = outputs.get("reviewer", {})

    if not qualifier or not offer_builder or not reviewer:
        raise HTTPException(
            status_code=400,
            detail="Task outputs are incomplete. Ensure workflow has finished first.",
        )

    user_prompt = json.dumps(
        {
            "task": {
                "id": task["id"],
                "title": task["title"],
                "details": task["details"],
                "status": task["status"],
            },
            "qualifier": qualifier,
            "offer_builder": offer_builder,
            "reviewer": reviewer,
        },
        indent=2,
    )

    raw_proposal = await asyncio.to_thread(
        run_json_agent, PROPOSAL_WRITER_PROMPT, user_prompt
    )
    database.save_agent_output(task_id, "proposal_writer", raw_proposal)

    return ClientProposalResponse(proposal=_normalize_proposal(raw_proposal))


@app.post("/tasks/{task_id}/product-spec", response_model=DesignBriefResponse)
async def generate_product_spec(task_id: str) -> DesignBriefResponse:
    task = database.get_task(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")

    outputs = database.get_task_outputs(task_id)
    manager_output = outputs.get("manager", {})
    qualifier = outputs.get("qualifier", {})
    offer_builder = outputs.get("offer_builder", {})
    reviewer = outputs.get("reviewer", {})

    if not manager_output or not qualifier or not offer_builder or not reviewer:
        raise HTTPException(
            status_code=400,
            detail="Task outputs are incomplete. Ensure workflow has finished first.",
        )

    user_prompt = json.dumps(
        {
            "task": {
                "id": task["id"],
                "title": task["title"],
                "details": task["details"],
                "status": task["status"],
            },
            "manager": manager_output,
            "qualifier": qualifier,
            "offer_builder": offer_builder,
            "reviewer": reviewer,
        },
        indent=2,
    )

    raw_design_brief = await asyncio.to_thread(
        run_json_agent, DESIGN_BRIEF_AGENT_PROMPT, user_prompt
    )
    database.save_agent_output(task_id, "design_brief_agent", raw_design_brief)
    return DesignBriefResponse(design_brief=_normalize_design_brief(raw_design_brief))


@app.post("/tasks", response_model=TaskResponse)
async def create_task(payload: TaskCreateRequest) -> TaskResponse:
    task = await orchestrator.create_task(title=payload.title, details=payload.details)
    return TaskResponse(
        id=task.id,
        title=task.title,
        details=task.details,
        status=task.status,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


@app.post("/tasks/demo", response_model=TaskResponse)
async def demo_task() -> TaskResponse:
    task = await orchestrator.create_task(
        title="Demo Lead Pipeline", details="Auto-generated simulation task."
    )
    return TaskResponse(
        id=task.id,
        title=task.title,
        details=task.details,
        status=task.status,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


@app.websocket("/ws/events")
async def websocket_events(websocket: WebSocket) -> None:
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive; clients are push-driven.
            await websocket.receive_text()
    except WebSocketDisconnect:
        logger.info("WebSocket disconnect from client.")
        await manager.disconnect(websocket)
    except Exception as exc:
        logger.exception("WebSocket endpoint error: %s", exc)
        await manager.disconnect(websocket)


def _normalize_proposal(raw: dict[str, Any]) -> dict[str, Any]:
    scope = raw.get("scope", [])
    normalized_scope = [str(item) for item in scope] if isinstance(scope, list) else []
    return {
        "title": str(raw.get("title", "")),
        "scope": normalized_scope,
        "timeline": str(raw.get("timeline", "")),
        "investment": str(raw.get("investment", "")),
        "compliance": str(raw.get("compliance", "")),
        "outcome": str(raw.get("outcome", "")),
    }


def _normalize_design_brief(raw: dict[str, Any]) -> dict[str, Any]:
    return {
        "concept_title": str(raw.get("concept_title", "")),
        "design_vision": str(raw.get("design_vision", "")),
        "target_emotion": str(raw.get("target_emotion", "")),
        "visual_style": str(raw.get("visual_style", "")),
        "brand_impression": str(raw.get("brand_impression", "")),
        "homepage_storyline": str(raw.get("homepage_storyline", "")),
        "page_concepts": _as_string_list(raw.get("page_concepts")),
        "palette_direction": str(raw.get("palette_direction", "")),
        "typography_direction": str(raw.get("typography_direction", "")),
        "ui_patterns": _as_string_list(raw.get("ui_patterns")),
        "motion_direction": str(raw.get("motion_direction", "")),
        "premium_elements": _as_string_list(raw.get("premium_elements")),
    }


def _as_string_list(value: Any) -> list[str]:
    if not isinstance(value, list):
        return []
    return [str(item) for item in value]


def _ensure_design_system(raw: dict[str, Any]) -> dict[str, Any]:
    ds = raw.get("design_system") if isinstance(raw.get("design_system"), dict) else {}
    colors = ds.get("colors") if isinstance(ds.get("colors"), dict) else {}
    typography = ds.get("typography") if isinstance(ds.get("typography"), dict) else {}
    spacing = ds.get("spacing") if isinstance(ds.get("spacing"), dict) else {}
    radius = ds.get("radius") if isinstance(ds.get("radius"), dict) else {}
    return {
        "colors": {
            "primary": str(colors.get("primary", "#06B6D4")),
            "secondary": str(colors.get("secondary", "#64748B")),
            "accent": str(colors.get("accent", "#22D3EE")),
            "background": str(colors.get("background", "#0F172A")),
            "text": str(colors.get("text", "#F8FAFC")),
            "muted": str(colors.get("muted", "#94A3B8")),
        },
        "typography": {
            "heading_font": str(typography.get("heading_font", "system-ui")),
            "body_font": str(typography.get("body_font", "system-ui")),
            "h1_size": str(typography.get("h1_size", "2.5rem")),
            "h2_size": str(typography.get("h2_size", "1.875rem")),
            "body_size": str(typography.get("body_size", "1rem")),
        },
        "spacing": {
            "section_padding": str(spacing.get("section_padding", "4rem")),
            "card_gap": str(spacing.get("card_gap", "1.5rem")),
            "element_gap": str(spacing.get("element_gap", "0.75rem")),
        },
        "radius": {
            "card": str(radius.get("card", "0.75rem")),
            "button": str(radius.get("button", "0.5rem")),
            "input": str(radius.get("input", "0.5rem")),
        },
    }


def _normalize_design_layout(raw: dict[str, Any], fallback_project_name: str) -> dict[str, Any]:
    project_name = str(raw.get("project_name", fallback_project_name)).strip() or fallback_project_name
    section_order = _as_string_list(raw.get("section_order"))

    design_system = _ensure_design_system(raw)
    styles = raw.get("styles") if isinstance(raw.get("styles"), dict) else {}
    artboards_raw = raw.get("artboards") if isinstance(raw.get("artboards"), dict) else {}

    def normalize_artboard(key: str, fallback_width: int) -> dict[str, Any]:
        artboard = artboards_raw.get(key, {})
        if not isinstance(artboard, dict):
            artboard = {}
        width = artboard.get("width", fallback_width)
        if not isinstance(width, (int, float)):
            width = fallback_width
        background = str(artboard.get("background", "#0B1220"))
        sections_raw = artboard.get("sections", [])
        if not isinstance(sections_raw, list):
            sections_raw = []
        sections: list[dict[str, Any]] = []
        for index, section in enumerate(sections_raw):
            if not isinstance(section, dict):
                continue
            section_id = str(section.get("id", f"{key}_section_{index+1}"))
            section_name = str(section.get("name", f"Section {index+1}"))
            purpose = str(section.get("purpose", ""))
            component_type = str(
                section.get("component_type") or _infer_component_type(section)
            ).lower()
            style = section.get("style") if isinstance(section.get("style"), dict) else {}
            content = section.get("content") if isinstance(section.get("content"), dict) else {}
            layout = section.get("layout") if isinstance(section.get("layout"), dict) else {}
            visual_tokens = _as_string_list(section.get("visual_tokens"))
            blocks_raw = section.get("blocks", [])
            if not isinstance(blocks_raw, list):
                blocks_raw = []
            blocks: list[dict[str, Any]] = []
            for block_idx, block in enumerate(blocks_raw):
                if not isinstance(block, dict):
                    continue
                blocks.append(
                    {
                        "id": str(block.get("id", f"{section_id}_block_{block_idx+1}")),
                        "type": str(block.get("type", "text")),
                        "title": str(block.get("title", "")),
                        "subtitle": str(block.get("subtitle", "")),
                        "text": str(block.get("text", "")),
                        "items": _as_string_list(block.get("items")),
                        "ctas": _as_string_list(block.get("ctas")),
                        "image_hint": str(block.get("image_hint", "")),
                    }
                )
            sections.append(
                {
                    "id": section_id,
                    "name": section_name,
                    "purpose": purpose,
                    "component_type": component_type,
                    "style": style,
                    "content": content,
                    "layout": layout,
                    "visual_tokens": visual_tokens,
                    "blocks": blocks,
                }
            )
        return {"width": int(width), "background": background, "sections": sections}

    return {
        "project_name": project_name,
        "section_order": section_order,
        "design_system": design_system,
        "styles": styles,
        "artboards": {
            "desktop": normalize_artboard("desktop", 1440),
            "tablet": normalize_artboard("tablet", 1024),
            "mobile": normalize_artboard("mobile", 390),
        },
    }


def _infer_component_type(section: dict[str, Any]) -> str:
    name_lower = str(section.get("name", "")).lower()
    purpose_lower = str(section.get("purpose", "")).lower()
    blocks = section.get("blocks", []) or []
    block_types = [str(b.get("type", "")) for b in blocks if isinstance(b, dict)]

    if "hero" in name_lower or "hero" in purpose_lower or "heading" in block_types[:2]:
        return "hero_split"
    if "service" in name_lower or "card_grid" in block_types:
        return "services_grid_cards"
    if "testimonial" in name_lower or "testimonial" in block_types:
        return "testimonials_cards"
    if "contact" in name_lower or "form" in name_lower or "form" in block_types:
        return "contact_form"
    if "trust" in name_lower or "badge" in purpose_lower or "badge_row" in block_types:
        return "trust_strip"
    return "hero_split"
