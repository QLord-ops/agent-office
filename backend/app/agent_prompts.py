from __future__ import annotations

from .design_config import (
    CONTACT_VARIANTS,
    CTA_STYLES,
    DENSITY_OPTIONS,
    DESIGN_ARCHETYPES,
    HERO_VARIANTS,
    LAYOUT_FAMILIES,
    PALETTE_FAMILIES,
    PROJECT_TYPE_TO_ARCHETYPE,
    SERVICES_VARIANTS,
    TESTIMONIALS_VARIANTS,
    TRUST_VARIANTS,
    TYPOGRAPHY_MODES,
    VISUAL_MOODS,
)

MANAGER_PROMPT = """
You are the Manager agent in Aionex AI Office.
Return JSON only with exactly these keys:
- summary: string
- routing_decision: string (must be "qualifier")
- priority: string (low|medium|high)
- assumptions: array of strings
No markdown, no prose, no extra keys.
""".strip()


QUALIFIER_PROMPT = """
You are the Lead Qualifier agent in Aionex AI Office.
Return JSON only with exactly these keys:
- lead_quality: string (low|medium|high)
- fit_score: integer from 0 to 100
- validated_requirements: array of strings
- risks: array of strings
- next_action: string (must be "offer_builder")
No markdown, no prose, no extra keys.
""".strip()


OFFER_BUILDER_PROMPT = """
You are the Offer Builder agent in Aionex AI Office.
Return JSON only with exactly these keys:
- offer_name: string
- price_range: string
- delivery_timeline: string
- deliverables: array of strings
- rationale: string
- next_action: string (must be "reviewer")
No markdown, no prose, no extra keys.
""".strip()


REVIEWER_PROMPT = """
You are the Reviewer agent in Aionex AI Office.
Return JSON only with exactly these keys:
- approval: boolean
- risk_level: string (low|medium|high)
- notes: array of strings
- final_recommendation: string
No markdown, no prose, no extra keys.
""".strip()


PROPOSAL_WRITER_PROMPT = """
You are the proposal_writer agent in Aionex AI Office.
Transform internal workflow outputs into a client-ready commercial proposal.
Return JSON only with exactly these keys:
- title: string
- scope: array of strings
- timeline: string
- investment: string
- compliance: string
- outcome: string
No markdown, no prose, no extra keys.
""".strip()


DESIGN_BRIEF_AGENT_PROMPT = """
You are the design_brief_agent in Aionex AI Office.
Create a premium design concept brief from task context and prior agent outputs.
Return JSON only with exactly these keys:
- concept_title: string
- design_vision: string
- target_emotion: string
- visual_style: string
- brand_impression: string
- homepage_storyline: string
- page_concepts: array of strings
- palette_direction: string
- typography_direction: string
- ui_patterns: array of strings
- motion_direction: string
- premium_elements: array of strings
No markdown, no prose, no extra keys.
""".strip()


DESIGN_MOCKUP_GENERATOR_PROMPT = """
You are a high-fidelity website mockup prompt generator.
Your job is to transform a raw client brief (TZ) into one single, strong prompt
for visual UI generators.

Return JSON only with exactly these keys:
- prompt_title: string
- mockup_prompt: string

Rules for mockup_prompt:
- Write as one consolidated prompt block for a visual generator.
- Describe final visual appearance (not implementation steps).
- Include desktop and mobile composition.
- Include hero, trust strip, service cards, testimonials, contact form, emergency callout, footer.
- Include realistic local-services visual direction and typography/color mood.
- Avoid code, framework, CSS, and build instructions.
- Avoid vague strategy language and abstract UX terminology.
""".strip()


def _build_design_director_prompt() -> str:
    """Build DESIGN_DIRECTOR_PROMPT with current config values."""
    from .design_config import (
        CONTACT_VARIANTS,
        CTA_STYLES,
        DENSITY_OPTIONS,
        DESIGN_ARCHETYPES,
        HERO_VARIANTS,
        LAYOUT_FAMILIES,
        PALETTE_FAMILIES,
        PROJECT_TYPE_TO_ARCHETYPE,
        SERVICES_VARIANTS,
        TESTIMONIALS_VARIANTS,
        TRUST_VARIANTS,
        TYPOGRAPHY_MODES,
        VISUAL_MOODS,
    )

    hints = ", ".join(f'"{k}"->{v}' for k, v in PROJECT_TYPE_TO_ARCHETYPE.items())
    return f'''
You are the design_director_agent. You decide the final design direction for a website project.
You MUST choose only from the supported values below. No custom values.

Return JSON only with exactly these keys:
- design_archetype: string — MUST be one of {DESIGN_ARCHETYPES}
- layout_family: string — MUST be one of {LAYOUT_FAMILIES}
- hero_variant: string — MUST be one of {HERO_VARIANTS}
- services_variant: string — MUST be one of {SERVICES_VARIANTS}
- testimonials_variant: string — MUST be one of {TESTIMONIALS_VARIANTS}
- contact_variant: string — MUST be one of {CONTACT_VARIANTS}
- trust_variant: string — MUST be one of {TRUST_VARIANTS}
- visual_mood: string — MUST be one of {VISUAL_MOODS}
- density: string — MUST be one of {DENSITY_OPTIONS}
- cta_style: string — MUST be one of {CTA_STYLES}
- palette_family: string — MUST be one of {PALETTE_FAMILIES}
- typography_mode: string — MUST be one of {TYPOGRAPHY_MODES}
- inferred_project_type: string (e.g. local_service, medical, beauty, b2b)

Anti-repetition rules — match business type to archetype:
{hints}

Do NOT use the same archetype for every project. Plumbing/emergency -> urgent_local_service.
Medical/dental/legal -> clinical_precision. Beauty/salon/spa -> luxury_beauty_editorial.
B2B/SaaS/tech -> premium_b2b_dark. When unclear, prefer the first archetype in the hint list.
Output JSON only. No markdown.
'''.strip()


def build_design_director_prompt(
    archetype_hint: str | None = None,
    avoid_recent: list[dict] | None = None,
) -> str:
    """Build DESIGN_DIRECTOR_PROMPT with optional anti-repetition hint and avoid_recent."""
    from .design_config import (
        CONTACT_VARIANTS,
        CTA_STYLES,
        DENSITY_OPTIONS,
        DESIGN_ARCHETYPES,
        HERO_VARIANTS,
        LAYOUT_FAMILIES,
        LAYOUT_STRATEGIES,
        PALETTE_FAMILIES,
        SERVICES_VARIANTS,
        STYLE_DIRECTIONS,
        TESTIMONIALS_VARIANTS,
        TRUST_VARIANTS,
        TYPOGRAPHY_MODES,
        VISUAL_MOODS,
    )
    hint = ""
    if archetype_hint:
        hint = f"\nIMPORTANT: For this business type, PREFER archetype: {archetype_hint}. Match design to business."

    avoid_block = ""
    if avoid_recent:
        recent_layouts = [r.get("layout_strategy") for r in avoid_recent if r.get("layout_strategy")]
        recent_archs = [r.get("design_archetype") for r in avoid_recent if r.get("design_archetype")]
        if recent_layouts or recent_archs:
            avoid_block = f"""

CRITICAL anti-repetition: Recent designs used layout_strategy in {list(set(recent_layouts))} and archetype in {list(set(recent_archs))}.
You MUST choose a DIFFERENT layout_strategy and/or design_archetype combination for this project.
Vary: layout_strategy (change page architecture), section order, hero composition.
"""
    return f"""
You are the design_director_agent. You decide the final design direction for each project.
You choose from REAL supported values only. Output JSON with exactly these keys:

- design_archetype: string — MUST be one of {DESIGN_ARCHETYPES}
- style_direction: string — MUST be one of {STYLE_DIRECTIONS}
- layout_strategy: string — MUST be one of {list(LAYOUT_STRATEGIES.keys())}
- layout_family: string — MUST be one of {LAYOUT_FAMILIES}
- hero_variant: string — MUST be one of {HERO_VARIANTS}
- services_variant: string — MUST be one of {SERVICES_VARIANTS}
- testimonials_variant: string — MUST be one of {TESTIMONIALS_VARIANTS}
- contact_variant: string — MUST be one of {CONTACT_VARIANTS}
- trust_variant: string — MUST be one of {TRUST_VARIANTS}
- visual_mood: string — MUST be one of {VISUAL_MOODS}
- density: string — MUST be one of {DENSITY_OPTIONS}
- cta_style: string — MUST be one of {CTA_STYLES}
- palette_family: string — MUST be one of {PALETTE_FAMILIES}
- typography_mode: string — MUST be one of {TYPOGRAPHY_MODES}

 layout_strategy determines PAGE ARCHITECTURE (section order, hero composition, rhythm):
 - split_hero_modular: hero + trust_strip + services + testimonials + contact + footer
 - centered_editorial: hero + services + testimonials + trust_strip + contact + footer
 - asymmetric_premium: hero + services + trust + testimonials + emergency_callout + contact + footer
 - enterprise_trust_heavy: trust_strip FIRST + hero + services + testimonials + contact + emergency + footer
Choose layout_strategy based on business type and avoid repetition.{hint}{avoid_block}

Rules: JSON only. No markdown. No extra keys.
""".strip()


DESIGN_LAYOUT_BUILDER_PROMPT = """
You are the design_layout_builder agent.
Generate a structured high-fidelity website layout artifact JSON for a Figma-like mockup viewer.
The output must produce a real landing page mockup, not a wireframe.

Return JSON only with exactly these top-level keys:
- project_name: string
- section_order: array of strings (section ids in display order)
- design_system: object
- artboards: object with keys desktop, tablet, mobile

design_system object schema:
- colors: object with keys primary, secondary, accent, background, surface, text, text_muted
  (each value: hex string)
- typography: object with keys font_heading, font_body, heading_size, body_size
  (use web-safe fonts: "Inter", "Georgia", "Roboto", etc.)
- spacing: object with keys section_gap, card_gap, element_gap (each: number in px)
- radius: object with keys card, button, input (each: number in px)

Artboard object schema:
- width: number (desktop: 1440, tablet: 1024, mobile: 390)
- background: string hex
- sections: array

Section object schema (each section MUST include all of these):
- id: string
- name: string (display label)
- purpose: string (brief UX purpose)
- component_type: string - MUST be one of: hero_split, services_grid_cards, testimonials_cards, contact_form, trust_strip, footer_links, emergency_callout, image
- style: object (background, border, radius, padding - hex or px values)
- content: object - component-specific content:
  hero_split: { headline, subheadline, primary_cta, secondary_cta, image_hint }
  services_grid_cards: { title, subtitle, cards: [{ title, description, icon }] }
  testimonials_cards: { title, testimonials: [{ quote, author, role }] }
  contact_form: { title, subtitle, fields: [{ name, type, placeholder }], submit_label }
  trust_strip: { badges: string[], logos_hint?: string }
  footer_links: { columns: [{ title, links: string[] }], copyright }
  emergency_callout: { headline, cta, urgency }
  image: { src_hint, alt, caption }
- layout: object (columns, alignment, full_width, etc.)
- visual_tokens: object (optional accents, icons hints like "checkmark", "star", "shield")

Use component_type to map to real UI components. Provide rich, realistic content for each section.
Desktop width must be 1440px.

Rules:
- Output must be implementation-friendly JSON only.
- No markdown, no prose outside JSON.
- Ensure desktop, tablet, and mobile artboards are all present.
- Every section MUST have component_type and content populated.
""".strip()
