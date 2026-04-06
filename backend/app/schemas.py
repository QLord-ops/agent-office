from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field

from .models import AgentName, AgentStatus, TaskStatus


class TaskCreateRequest(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    details: str = Field(default="", max_length=1000)


class TaskResponse(BaseModel):
    id: str
    title: str
    details: str
    status: TaskStatus
    created_at: str
    updated_at: str


class EventResponse(BaseModel):
    type: str
    task_id: str
    timestamp: str
    payload: dict


class AgentSnapshot(BaseModel):
    name: AgentName
    status: AgentStatus
    current_zone: str
    updated_at: str


class TaskDetailResponse(BaseModel):
    task: TaskResponse
    outputs: dict[str, dict]


class ClientProposal(BaseModel):
    title: str
    scope: list[str]
    timeline: str
    investment: str
    compliance: str
    outcome: str


class ClientProposalResponse(BaseModel):
    proposal: ClientProposal


class DesignBrief(BaseModel):
    concept_title: str
    design_vision: str
    target_emotion: str
    visual_style: str
    brand_impression: str
    homepage_storyline: str
    page_concepts: list[str]
    palette_direction: str
    typography_direction: str
    ui_patterns: list[str]
    motion_direction: str
    premium_elements: list[str]


class DesignBriefResponse(BaseModel):
    design_brief: DesignBrief


class DesignLayoutResponse(BaseModel):
    design_layout: dict[str, Any]
