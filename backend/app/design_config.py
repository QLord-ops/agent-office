"""
Design Director configuration: supported archetypes and component variants.
The design_director_agent MUST choose only from these values.
"""

DESIGN_ARCHETYPES = [
    "urgent_local_service",
    "luxury_beauty_editorial",
    "clinical_precision",
    "premium_b2b_dark",
]

LAYOUT_FAMILIES = [
    "full_bleed_hero",
    "contained_hero",
    "split_hero",
    "centered_stacked",
]

HERO_VARIANTS = [
    "split_balanced",
    "split_emphasis_left",
    "trust_first_compact",
    "editorial_full_bleed",
]

SERVICES_VARIANTS = [
    "grid_cards",
    "grid_minimal",
    "list_detail",
]

TESTIMONIALS_VARIANTS = [
    "cards_grid",
    "carousel_quote",
    "minimal_quotes",
]

CONTACT_VARIANTS = [
    "form_centered",
    "form_split",
    "form_minimal",
]

TRUST_VARIANTS = [
    "badge_row",
    "logo_strip",
    "compact_badges",
]

VISUAL_MOODS = [
    "urgent_reassuring",
    "refined_elegant",
    "clinical_trustworthy",
    "professional_authoritative",
]

DENSITY_OPTIONS = [
    "compact",
    "comfortable",
    "spacious",
    "editorial",
]

CTA_STYLES = [
    "immediate_call",
    "soft_invitation",
    "clear_action",
    "bold_primary",
]

PALETTE_FAMILIES = [
    "urgent_warm",
    "luxury_neutral",
    "clinical_blue",
    "dark_premium",
]

TYPOGRAPHY_MODES = [
    "system_compact",
    "serif_editorial",
    "sans_clean",
    "sans_bold",
]

# Style directions: visual approach BEFORE layout (Stage B)
STYLE_DIRECTIONS = [
    "premium_editorial",  # magazine-like, large imagery, serif
    "commercial_b2b",     # corporate, clear hierarchy, trust blocks
    "industrial_premium", # technical, structured, professional
    "cinematic_modern",   # immersive, full-bleed, dramatic
    "minimal_luxury",     # white space, refined, subtle
    "structured_enterprise",  # forms-heavy, compliance, clear CTAs
]

# Layout strategies: distinct page architectures (Stage C)
# Each defines section_order, hero composition, and section layout hints
LAYOUT_STRATEGIES: dict[str, dict] = {
    "split_hero_modular": {
        "section_order": ["hero", "trust_strip", "services", "testimonials", "contact_form", "footer_links"],
        "hero_composition": "split",  # text left, image right or vice versa
        "hero_layout": "50-50 balanced",
        "services_layout": "grid_cards",
        "testimonials_layout": "cards_grid",
        "cta_style": "inline_in_hero",
        "rhythm": "modular_blocks",
    },
    "centered_editorial": {
        "section_order": ["hero", "services", "testimonials", "trust_strip", "contact_form", "footer_links"],
        "hero_composition": "centered",
        "hero_layout": "full-width centered text, image below",
        "services_layout": "grid_minimal",
        "testimonials_layout": "carousel_quote",
        "cta_style": "strip_below_hero",
        "rhythm": "editorial_flow",
    },
    "asymmetric_premium": {
        "section_order": ["hero", "services", "trust_strip", "testimonials", "emergency_callout", "contact_form", "footer_links"],
        "hero_composition": "asymmetric",
        "hero_layout": "70-30 or 30-70 split, emphasis on one side",
        "services_layout": "staggered_cards",
        "testimonials_layout": "minimal_quotes",
        "cta_style": "panel_highlight",
        "rhythm": "alternating_asymmetric",
    },
    "enterprise_trust_heavy": {
        "section_order": ["trust_strip", "hero", "services", "testimonials", "contact_form", "emergency_callout", "footer_links"],
        "hero_composition": "contained",
        "hero_layout": "contained width, trust badges above",
        "services_layout": "list_detail",
        "testimonials_layout": "cards_grid",
        "cta_style": "high_contrast_block",
        "rhythm": "structured_trust_first",
    },
}

# Section component_type mapping per variant (for layout builder)
HERO_COMPOSITION_TO_COMPONENT: dict[str, str] = {
    "split": "hero_split",
    "centered": "hero_split",  # same component, different content/layout hints
    "asymmetric": "hero_split",
    "contained": "hero_split",
    "full_bleed": "hero_split",
}

SERVICES_LAYOUT_TO_COMPONENT: dict[str, str] = {
    "grid_cards": "services_grid_cards",
    "grid_minimal": "services_grid_cards",
    "list_detail": "services_grid_cards",
    "staggered_cards": "services_grid_cards",
}

# Anti-repetition: preferred archetype per inferred business type
PROJECT_TYPE_TO_ARCHETYPE: dict[str, list[str]] = {
    "local_service": ["urgent_local_service", "luxury_beauty_editorial"],
    "plumber": ["urgent_local_service"],
    "locksmith": ["urgent_local_service"],
    "emergency": ["urgent_local_service"],
    "medical": ["clinical_precision"],
    "dental": ["clinical_precision"],
    "legal": ["clinical_precision"],
    "beauty": ["luxury_beauty_editorial"],
    "salon": ["luxury_beauty_editorial"],
    "spa": ["luxury_beauty_editorial"],
    "b2b": ["premium_b2b_dark", "clinical_precision"],
    "saas": ["premium_b2b_dark"],
    "tech": ["premium_b2b_dark"],
    "agency": ["premium_b2b_dark", "luxury_beauty_editorial"],
}

ARCHETYPE_DEFAULTS: dict[str, dict[str, str]] = {
    "urgent_local_service": {
        "layout_family": "split_hero",
        "hero_variant": "trust_first_compact",
        "services_variant": "grid_cards",
        "testimonials_variant": "cards_grid",
        "contact_variant": "form_centered",
        "trust_variant": "badge_row",
        "visual_mood": "urgent_reassuring",
        "density": "compact",
        "cta_style": "immediate_call",
        "palette_family": "urgent_warm",
        "typography_mode": "system_compact",
    },
    "luxury_beauty_editorial": {
        "layout_family": "full_bleed_hero",
        "hero_variant": "editorial_full_bleed",
        "services_variant": "grid_minimal",
        "testimonials_variant": "carousel_quote",
        "contact_variant": "form_split",
        "trust_variant": "logo_strip",
        "visual_mood": "refined_elegant",
        "density": "editorial",
        "cta_style": "soft_invitation",
        "palette_family": "luxury_neutral",
        "typography_mode": "serif_editorial",
    },
    "clinical_precision": {
        "layout_family": "contained_hero",
        "hero_variant": "split_emphasis_left",
        "services_variant": "list_detail",
        "testimonials_variant": "minimal_quotes",
        "contact_variant": "form_minimal",
        "trust_variant": "compact_badges",
        "visual_mood": "clinical_trustworthy",
        "density": "comfortable",
        "cta_style": "clear_action",
        "palette_family": "clinical_blue",
        "typography_mode": "sans_clean",
    },
    "premium_b2b_dark": {
        "layout_family": "split_hero",
        "hero_variant": "split_balanced",
        "services_variant": "grid_cards",
        "testimonials_variant": "cards_grid",
        "contact_variant": "form_centered",
        "trust_variant": "logo_strip",
        "visual_mood": "professional_authoritative",
        "density": "spacious",
        "cta_style": "bold_primary",
        "palette_family": "dark_premium",
        "typography_mode": "sans_bold",
    },
}

# Archetype -> preferred layout strategies (for selection and anti-repetition)
ARCHETYPE_TO_LAYOUT_STRATEGIES: dict[str, list[str]] = {
    "urgent_local_service": ["split_hero_modular", "enterprise_trust_heavy"],
    "luxury_beauty_editorial": ["centered_editorial", "asymmetric_premium"],
    "clinical_precision": ["enterprise_trust_heavy", "centered_editorial"],
    "premium_b2b_dark": ["asymmetric_premium", "split_hero_modular"],
}

# Services layouts supported by LAYOUT_STRATEGIES (extend SERVICES_VARIANTS mapping)
STAGGERED_CARDS = "staggered_cards"


def infer_archetype_hint(task_title: str, task_details: str) -> str | None:
    """Infer preferred archetype from task title/details for anti-repetition."""
    text = f"{task_title} {task_details}".lower()
    for project_type, archetypes in PROJECT_TYPE_TO_ARCHETYPE.items():
        if project_type in text and archetypes:
            return archetypes[0]
    return None


def normalize_design_director(raw: dict) -> dict:
    """Validate and normalize design_director LLM output against config."""
    def pick(key: str, allowed: list[str], fallback: str) -> str:
        v = str(raw.get(key, "")).strip().lower().replace(" ", "_")
        for a in allowed:
            if a.lower() == v:
                return a
        return fallback

    archetype_raw = str(raw.get("design_archetype", "")).strip().lower().replace(" ", "_")
    archetype = "premium_b2b_dark"
    for a in DESIGN_ARCHETYPES:
        if a.lower() == archetype_raw:
            archetype = a
            break
    defaults = ARCHETYPE_DEFAULTS.get(archetype, ARCHETYPE_DEFAULTS["premium_b2b_dark"])

    # Map archetype to preferred layout strategy (for diversity)
    layout_strategy_raw = str(raw.get("layout_strategy", "")).strip().lower().replace(" ", "_")
    strategy_list = list(LAYOUT_STRATEGIES.keys())
    if layout_strategy_raw in strategy_list:
        layout_strategy = layout_strategy_raw
    else:
        prefs = ARCHETYPE_TO_LAYOUT_STRATEGIES.get(archetype, ["split_hero_modular"])
        layout_strategy = prefs[0] if prefs else "split_hero_modular"

    return {
        "design_archetype": archetype,
        "layout_strategy": layout_strategy,
        "layout_family": pick("layout_family", LAYOUT_FAMILIES, defaults["layout_family"]),
        "hero_variant": pick("hero_variant", HERO_VARIANTS, defaults["hero_variant"]),
        "services_variant": pick("services_variant", SERVICES_VARIANTS, defaults["services_variant"]),
        "testimonials_variant": pick("testimonials_variant", TESTIMONIALS_VARIANTS, defaults["testimonials_variant"]),
        "contact_variant": pick("contact_variant", CONTACT_VARIANTS, defaults["contact_variant"]),
        "trust_variant": pick("trust_variant", TRUST_VARIANTS, defaults["trust_variant"]),
        "visual_mood": pick("visual_mood", VISUAL_MOODS, defaults["visual_mood"]),
        "density": pick("density", DENSITY_OPTIONS, defaults["density"]),
        "cta_style": pick("cta_style", CTA_STYLES, defaults["cta_style"]),
        "palette_family": pick("palette_family", PALETTE_FAMILIES, defaults["palette_family"]),
        "typography_mode": pick("typography_mode", TYPOGRAPHY_MODES, defaults["typography_mode"]),
    }


def get_layout_strategy_spec(layout_strategy: str) -> dict:
    """Return full spec for a layout strategy (section_order, hero_composition, etc.)."""
    return LAYOUT_STRATEGIES.get(
        layout_strategy,
        LAYOUT_STRATEGIES["split_hero_modular"],
    ).copy()


def parse_brief_from_task(task_title: str, task_details: str) -> dict[str, str]:
    """Parse brief params from task for style/layout selection."""
    text = f"{task_title} {task_details}".lower()
    industry = "general"
    audience = "broad"
    for k in ("plumber", "locksmith", "emergency", "local"):
        if k in text:
            industry = "local_service"
            audience = "local_customers"
            break
    for k in ("medical", "dental", "legal"):
        if k in text:
            industry = "professional"
            audience = "clients"
            break
    for k in ("beauty", "salon", "spa"):
        if k in text:
            industry = "beauty"
            audience = "consumers"
            break
    for k in ("b2b", "saas", "tech", "agency"):
        if k in text:
            industry = "b2b"
            audience = "business"
            break
    return {"industry": industry, "audience": audience}
def infer_archetype_hint(task_title: str, task_details: str) -> str | None:
    """Infer preferred archetype from task for anti-repetition."""
    text = f"{task_title} {task_details}".lower()
    for project_type, archetypes in PROJECT_TYPE_TO_ARCHETYPE.items():
        if project_type in text and archetypes:
            return archetypes[0]
    return None


def normalize_design_director(raw: dict) -> dict:
    """Validate and normalize design_director LLM output against config."""
    def pick(key: str, allowed: list[str]) -> str:
        v = str(raw.get(key, "")).strip().lower().replace(" ", "_") if raw else ""
        for a in allowed:
            if a.lower() == v:
                return a
        return allowed[0]

    archetype = pick("design_archetype", DESIGN_ARCHETYPES)
    defaults = ARCHETYPE_DEFAULTS.get(archetype, ARCHETYPE_DEFAULTS["premium_b2b_dark"])
    return {
        "design_archetype": pick("design_archetype", DESIGN_ARCHETYPES),
        "layout_family": pick("layout_family", LAYOUT_FAMILIES),
        "hero_variant": pick("hero_variant", HERO_VARIANTS) or defaults["hero_variant"],
        "services_variant": pick("services_variant", SERVICES_VARIANTS) or defaults["services_variant"],
        "testimonials_variant": pick("testimonials_variant", TESTIMONIALS_VARIANTS) or defaults["testimonials_variant"],
        "contact_variant": pick("contact_variant", CONTACT_VARIANTS) or defaults["contact_variant"],
        "trust_variant": pick("trust_variant", TRUST_VARIANTS) or defaults["trust_variant"],
        "visual_mood": pick("visual_mood", VISUAL_MOODS) or defaults["visual_mood"],
        "density": pick("density", DENSITY_OPTIONS) or defaults["density"],
        "cta_style": pick("cta_style", CTA_STYLES) or defaults["cta_style"],
        "palette_family": pick("palette_family", PALETTE_FAMILIES) or defaults["palette_family"],
        "typography_mode": pick("typography_mode", TYPOGRAPHY_MODES) or defaults["typography_mode"],
    }


def infer_archetype_hint(title: str, details: str) -> str | None:
    """Infer preferred archetype from task title/details for anti-repetition."""
    text = f"{title} {details}".lower()
    for project_type, archetypes in PROJECT_TYPE_TO_ARCHETYPE.items():
        if project_type in text:
            return archetypes[0] if archetypes else None
    return None


def normalize_design_director(raw: dict) -> dict:
    """Validate and normalize design_director LLM output against config."""
    def pick(key: str, allowed: list[str]) -> str:
        v = str(raw.get(key, "")).strip().lower().replace(" ", "_")
        for a in allowed:
            if a.lower() == v:
                return a
        return allowed[0]

    archetype = pick("design_archetype", DESIGN_ARCHETYPES)
    defaults = ARCHETYPE_DEFAULTS.get(archetype, ARCHETYPE_DEFAULTS["premium_b2b_dark"])
    return {
        "design_archetype": archetype,
        "layout_family": pick("layout_family", LAYOUT_FAMILIES),
        "hero_variant": pick("hero_variant", HERO_VARIANTS) or defaults["hero_variant"],
        "services_variant": pick("services_variant", SERVICES_VARIANTS) or defaults["services_variant"],
        "testimonials_variant": pick("testimonials_variant", TESTIMONIALS_VARIANTS) or defaults["testimonials_variant"],
        "contact_variant": pick("contact_variant", CONTACT_VARIANTS) or defaults["contact_variant"],
        "trust_variant": pick("trust_variant", TRUST_VARIANTS) or defaults["trust_variant"],
        "visual_mood": pick("visual_mood", VISUAL_MOODS) or defaults["visual_mood"],
        "density": pick("density", DENSITY_OPTIONS) or defaults["density"],
        "cta_style": pick("cta_style", CTA_STYLES) or defaults["cta_style"],
        "palette_family": pick("palette_family", PALETTE_FAMILIES) or defaults["palette_family"],
        "typography_mode": pick("typography_mode", TYPOGRAPHY_MODES) or defaults["typography_mode"],
    }


def infer_archetype_hint(task_title: str, task_details: str) -> str | None:
    """Infer preferred archetype from task content. Used for anti-repetition."""
    text = f"{task_title} {task_details}".lower()
    for project_type, archetypes in PROJECT_TYPE_TO_ARCHETYPE.items():
        if project_type in text:
            return archetypes[0] if archetypes else None
    return None


def normalize_design_director(raw: dict) -> dict:
    """Validate and normalize design_director_agent output against config."""
    defaults = ARCHETYPE_DEFAULTS
    archetype = str(raw.get("design_archetype", "premium_b2b_dark")).strip().lower()
    if archetype not in DESIGN_ARCHETYPES:
        archetype = "premium_b2b_dark"
    fallback = defaults.get(archetype, defaults["premium_b2b_dark"])

    def pick(keys: list[str], valid: list[str]) -> str:
        for k in keys:
            v = str(raw.get(k, "")).strip().lower()
            if v in valid:
                return v
        return ""

    return {
        "design_archetype": archetype,
        "layout_family": pick(["layout_family"], LAYOUT_FAMILIES) or fallback.get("layout_family", "split_hero"),
        "hero_variant": pick(["hero_variant"], HERO_VARIANTS) or fallback["hero_variant"],
        "services_variant": pick(["services_variant"], SERVICES_VARIANTS) or fallback["services_variant"],
        "testimonials_variant": pick(["testimonials_variant"], TESTIMONIALS_VARIANTS) or fallback["testimonials_variant"],
        "contact_variant": pick(["contact_variant"], CONTACT_VARIANTS) or fallback["contact_variant"],
        "trust_variant": pick(["trust_variant"], TRUST_VARIANTS) or fallback["trust_variant"],
        "visual_mood": pick(["visual_mood"], VISUAL_MOODS) or fallback["visual_mood"],
        "density": pick(["density"], DENSITY_OPTIONS) or fallback["density"],
        "cta_style": pick(["cta_style"], CTA_STYLES) or fallback["cta_style"],
        "palette_family": pick(["palette_family"], PALETTE_FAMILIES) or fallback["palette_family"],
        "typography_mode": pick(["typography_mode"], TYPOGRAPHY_MODES) or fallback["typography_mode"],
        "rationale": str(raw.get("rationale", "")),
    }


def infer_archetype_hint(task_title: str, task_details: str) -> str | None:
    """Infer preferred archetype from task text for anti-repetition."""
    text = f"{task_title} {task_details}".lower()
    for project_type, archetypes in PROJECT_TYPE_TO_ARCHETYPE.items():
        if project_type in text:
            return archetypes[0] if archetypes else None
    return None


def normalize_design_director(raw: dict) -> dict:
    """Validate and normalize design_director_agent output. Fallback to archetype defaults."""
    from .design_config import ARCHETYPE_DEFAULTS

    def _pick(key: str, default: str, allowed: list[str]) -> str:
        val = str(raw.get(key, default)).strip().lower().replace(" ", "_")
        return val if val in allowed else default

    archetype = _pick("design_archetype", "urgent_local_service", DESIGN_ARCHETYPES)
    defaults = ARCHETYPE_DEFAULTS.get(archetype, ARCHETYPE_DEFAULTS["urgent_local_service"])

    return {
        "design_archetype": archetype,
        "layout_family": _pick("layout_family", defaults["layout_family"], LAYOUT_FAMILIES),
        "hero_variant": _pick("hero_variant", defaults["hero_variant"], HERO_VARIANTS),
        "services_variant": _pick("services_variant", defaults["services_variant"], SERVICES_VARIANTS),
        "testimonials_variant": _pick("testimonials_variant", defaults["testimonials_variant"], TESTIMONIALS_VARIANTS),
        "contact_variant": _pick("contact_variant", defaults["contact_variant"], CONTACT_VARIANTS),
        "trust_variant": _pick("trust_variant", defaults["trust_variant"], TRUST_VARIANTS),
        "visual_mood": _pick("visual_mood", defaults["visual_mood"], VISUAL_MOODS),
        "density": _pick("density", defaults["density"], DENSITY_OPTIONS),
        "cta_style": _pick("cta_style", defaults["cta_style"], CTA_STYLES),
        "palette_family": _pick("palette_family", defaults["palette_family"], PALETTE_FAMILIES),
        "typography_mode": _pick("typography_mode", defaults["typography_mode"], TYPOGRAPHY_MODES),
    }


def infer_archetype_hint(task_title: str, task_details: str) -> str | None:
    """Infer preferred archetype from task title/details for anti-repetition."""
    text = f"{task_title} {task_details}".lower()
    for project_type, archetypes in PROJECT_TYPE_TO_ARCHETYPE.items():
        if project_type in text:
            return archetypes[0] if archetypes else None
    return None


def normalize_design_director(raw: dict) -> dict:
    """Validate and normalize design_director_agent output to supported values."""
    def pick(choices: list[str], val: str | None) -> str:
        if val and str(val).lower().replace("-", "_") in [c.lower() for c in choices]:
            return str(val).lower().replace("-", "_")
        return choices[0] if choices else ""

    archetype = pick(DESIGN_ARCHETYPES, raw.get("design_archetype"))
    defaults = ARCHETYPE_DEFAULTS.get(archetype, {})

    layout_strategy_raw = str(raw.get("layout_strategy", "")).strip().lower().replace(" ", "_")
    strategy_list = list(LAYOUT_STRATEGIES.keys())
    if layout_strategy_raw in strategy_list:
        layout_strategy = layout_strategy_raw
    else:
        prefs = ARCHETYPE_TO_LAYOUT_STRATEGIES.get(archetype, ["split_hero_modular"])
        layout_strategy = prefs[0] if prefs else "split_hero_modular"

    style_direction = pick(STYLE_DIRECTIONS, raw.get("style_direction")) or STYLE_DIRECTIONS[0]

    return {
        "design_archetype": archetype,
        "style_direction": style_direction,
        "layout_strategy": layout_strategy,
        "layout_family": pick(LAYOUT_FAMILIES, raw.get("layout_family")) or defaults.get("layout_family", LAYOUT_FAMILIES[0]),
        "hero_variant": pick(HERO_VARIANTS, raw.get("hero_variant")) or defaults.get("hero_variant", HERO_VARIANTS[0]),
        "services_variant": pick(SERVICES_VARIANTS, raw.get("services_variant")) or defaults.get("services_variant", SERVICES_VARIANTS[0]),
        "testimonials_variant": pick(TESTIMONIALS_VARIANTS, raw.get("testimonials_variant")) or defaults.get("testimonials_variant", TESTIMONIALS_VARIANTS[0]),
        "contact_variant": pick(CONTACT_VARIANTS, raw.get("contact_variant")) or defaults.get("contact_variant", CONTACT_VARIANTS[0]),
        "trust_variant": pick(TRUST_VARIANTS, raw.get("trust_variant")) or defaults.get("trust_variant", TRUST_VARIANTS[0]),
        "visual_mood": pick(VISUAL_MOODS, raw.get("visual_mood")) or defaults.get("visual_mood", VISUAL_MOODS[0]),
        "density": pick(DENSITY_OPTIONS, raw.get("density")) or defaults.get("density", DENSITY_OPTIONS[0]),
        "cta_style": pick(CTA_STYLES, raw.get("cta_style")) or defaults.get("cta_style", CTA_STYLES[0]),
        "palette_family": pick(PALETTE_FAMILIES, raw.get("palette_family")) or defaults.get("palette_family", PALETTE_FAMILIES[0]),
        "typography_mode": pick(TYPOGRAPHY_MODES, raw.get("typography_mode")) or defaults.get("typography_mode", TYPOGRAPHY_MODES[0]),
    }
