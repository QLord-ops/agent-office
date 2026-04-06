"""Design layout generation service. Callable from orchestrator and HTTP endpoint."""

from __future__ import annotations

import asyncio
import json
import logging
from typing import Any

from . import database
from .agent_prompts import DESIGN_LAYOUT_BUILDER_PROMPT, build_design_director_prompt
from .design_config import get_layout_strategy_spec, infer_archetype_hint, normalize_design_director
from .llm import run_json_agent

logger = logging.getLogger("aionex.design")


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


def _normalize_design_layout(raw: dict[str, Any], fallback_project_name: str) -> dict[str, Any]:
    project_name = (
        str(raw.get("project_name", fallback_project_name)).strip() or fallback_project_name
    )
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


def _build_layout_user_prompt(
    task_title: str,
    task_details: str,
    validated_requirements: list[str],
    deliverables: list[str],
    final_recommendation: str,
    design_director: dict[str, Any],
) -> str:
    """Build layout builder user prompt with explicit page_architecture from layout_strategy."""
    layout_strategy = design_director.get("layout_strategy") or "split_hero_modular"
    page_arch = get_layout_strategy_spec(layout_strategy)
    section_order = page_arch.get("section_order", ["hero", "trust_strip", "services", "testimonials", "contact_form", "footer_links"])
    hero_composition = page_arch.get("hero_composition", "split")
    services_layout = page_arch.get("services_layout", "grid_cards")
    testimonials_layout = page_arch.get("testimonials_layout", "cards_grid")
    cta_hint = page_arch.get("cta_style", "inline_in_hero")
    rhythm = page_arch.get("rhythm", "modular_blocks")

    struct_hint = (
        "CRITICAL: page_architecture drives STRUCTURE. You MUST follow it exactly. "
        f"section_order MUST be exactly (in this order): {section_order}. "
        f"hero_composition: {hero_composition}. "
        f"services_layout: {services_layout}. testimonials_layout: {testimonials_layout}. "
        f"cta_style: {cta_hint}. rhythm: {rhythm}. "
        "Generate sections in section_order order. Map section ids to component_type: "
        "hero->hero_split, trust_strip->trust_strip, services->services_grid_cards, "
        "testimonials->testimonials_cards, contact_form->contact_form, footer_links->footer_links, "
        "emergency_callout->emergency_callout."
    )
    return json.dumps(
        {
            "task_title": task_title,
            "task_details": task_details,
            "qualifier_validated_requirements": validated_requirements,
            "offer_builder_deliverables": deliverables,
            "reviewer_final_recommendation": final_recommendation,
            "design_director": design_director,
            "page_architecture": {
                "section_order": section_order,
                "hero_composition": hero_composition,
                "services_layout": services_layout,
                "testimonials_layout": testimonials_layout,
                "cta_style": cta_hint,
                "rhythm": rhythm,
            },
            "structure_instruction": struct_hint,
            "objective": (
                "Generate layout EXACTLY following page_architecture for section order and composition. "
                "Apply design_director (palette_family, typography_mode) for colors/fonts. "
                "Content must reflect task_title and deliverables - no generic placeholders."
            ),
        },
        indent=2,
    )


async def run_layout_generation(task_id: str) -> dict[str, Any]:
    """
    Generate design layout for task. Requires design_director output.
    Saves to task_outputs under design_layout_builder.
    Returns design_layout dict.
    """
    task = database.get_task(task_id)
    if task is None:
        raise ValueError(f"Task {task_id} not found")

    outputs = database.get_task_outputs(task_id)
    qualifier = outputs.get("qualifier", {}) or outputs.get("lead_qualifier", {})
    offer_builder = outputs.get("offer_builder", {})
    reviewer = outputs.get("reviewer", {})
    design_director = outputs.get("design_director", {})

    validated_requirements = qualifier.get("validated_requirements", [])
    deliverables = offer_builder.get("deliverables", [])
    final_recommendation = reviewer.get("final_recommendation", "")

    if not isinstance(validated_requirements, list):
        validated_requirements = []
    if not isinstance(deliverables, list):
        deliverables = []
    if not isinstance(final_recommendation, str):
        final_recommendation = str(final_recommendation or "")

    if not design_director or not design_director.get("design_archetype"):
        logger.info("[design_service] design_director missing, running inline")
        archetype_hint = infer_archetype_hint(task["title"], task["details"])
        avoid_recent: list[dict] = []
        if hasattr(database, "get_recent_design_director_outputs"):
            avoid_recent = database.get_recent_design_director_outputs(exclude_task_id=task_id, limit=5)
        director_prompt = build_design_director_prompt(
            archetype_hint=archetype_hint,
            avoid_recent=avoid_recent,
        )
        director_user = json.dumps(
            {
                "task_title": task["title"],
                "task_details": task["details"],
                "qualifier_output": qualifier,
                "offer_builder_output": offer_builder,
                "reviewer_output": reviewer,
            },
            indent=2,
        )
        director_raw = await asyncio.to_thread(run_json_agent, director_prompt, director_user)
        design_director = normalize_design_director(director_raw)
        database.save_agent_output(task_id, "design_director", design_director)

    logger.info("[design_service] starting layout generation task_id=%s", task_id[:8])

    user_prompt = _build_layout_user_prompt(
        task_title=task["title"],
        task_details=task["details"],
        validated_requirements=validated_requirements,
        deliverables=deliverables,
        final_recommendation=final_recommendation,
        design_director=design_director,
    )

    raw = await asyncio.to_thread(run_json_agent, DESIGN_LAYOUT_BUILDER_PROMPT, user_prompt)
    design_layout = _normalize_design_layout(raw, task["title"])
    design_layout["design_director"] = design_director

    database.save_agent_output(
        task_id=task_id,
        agent_name="design_layout_builder",
        output=design_layout,
    )

    logger.info(
        "[design_service] layout saved task_id=%s project=%s",
        task_id[:8],
        design_layout.get("project_name", "")[:30],
    )
    return design_layout
