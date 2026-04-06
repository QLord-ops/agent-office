# Cinematic Design Engine — Architecture Specification

Reference-trained design intelligence layer for visually differentiated, cutting-edge website mockups with 3D/WebGL/cinematic presentation support.

---

## 1. design_reference_library

Structured dataset of design examples. Curated reference patterns for the strategy agent.

### File: `backend/app/data/design_reference_library.json`

```json
{
  "version": "1.0",
  "project_types": [
    "b2b_saas",
    "local_service",
    "e_commerce",
    "agency_portfolio",
    "medical_clinic",
    "luxury_brand",
    "family_business",
    "tech_product"
  ],
  "design_archetypes": {
    "cinematic_b2b_dark": {
      "description": "Dark B2B SaaS with cinematic hero, strong contrast",
      "scene_types": ["floating_object_stage", "layered_glass_interface", "cinematic_split_hero"],
      "motion_types": ["scroll_chapters", "pinned_scene_storytelling"],
      "palette": { "primary": "#3B82F6", "background": "#0F172A", "mood": "professional_authoritative" },
      "density": "spacious",
      "3d_intensity": "medium",
      "cta_strategy": "single_primary_urgent"
    },
    "luxury_editorial_beauty": {
      "description": "Editorial beauty/luxury, serif typography, image-heavy",
      "scene_types": ["editorial_image_overlap", "abstract_volumetric_scene"],
      "motion_types": ["layered_parallax", "restrained_hover_physics"],
      "palette": { "primary": "#8B7355", "background": "#FAF9F7", "mood": "refined_elegant" },
      "density": "editorial",
      "3d_intensity": "low",
      "cta_strategy": "soft_invitation"
    },
    "clinical_precision": {
      "description": "Medical, legal, fintech — clean, trustworthy, precise",
      "scene_types": ["trust_first_local_hero", "product_pedestal"],
      "motion_types": ["restrained_hover_physics"],
      "palette": { "primary": "#0891B2", "background": "#FFFFFF", "mood": "clinical_trustworthy" },
      "density": "structured",
      "3d_intensity": "none",
      "cta_strategy": "clear_action_safe"
    },
    "urgent_local_service": {
      "description": "Plumber, locksmith, emergency — urgency, trust badges",
      "scene_types": ["trust_first_local_hero", "cinematic_split_hero"],
      "motion_types": ["scroll_chapters", "restrained_hover_physics"],
      "palette": { "primary": "#DC2626", "background": "#FFFBF5", "mood": "urgent_reassuring" },
      "density": "compact",
      "3d_intensity": "none",
      "cta_strategy": "immediate_call_action"
    },
    "futuristic_product_story": {
      "description": "Tech product, SaaS — futuristic, 3D assets",
      "scene_types": ["floating_object_stage", "abstract_volumetric_scene", "product_pedestal"],
      "motion_types": ["scrub_reveal", "layered_parallax", "pinned_scene_storytelling"],
      "palette": { "primary": "#22D3EE", "background": "#020617", "mood": "cutting_edge" },
      "density": "dynamic",
      "3d_intensity": "high",
      "cta_strategy": "bold_demo_cta"
    },
    "warm_family_service": {
      "description": "Family business, local — warm, approachable",
      "scene_types": ["trust_first_local_hero", "editorial_image_overlap"],
      "motion_types": ["restrained_hover_physics"],
      "palette": { "primary": "#B45309", "background": "#FFFBEB", "mood": "warm_approachable" },
      "density": "comfortable",
      "3d_intensity": "none",
      "cta_strategy": "soft_contact_invitation"
    }
  },
  "scene_types": [
    "floating_object_stage",
    "abstract_volumetric_scene",
    "layered_glass_interface",
    "product_pedestal",
    "cinematic_split_hero",
    "trust_first_local_hero",
    "editorial_image_overlap"
  ],
  "motion_types": [
    "scroll_chapters",
    "scrub_reveal",
    "pinned_scene_storytelling",
    "layered_parallax",
    "restrained_hover_physics"
  ],
  "visual_moods": [
    "professional_authoritative",
    "refined_elegant",
    "clinical_trustworthy",
    "urgent_reassuring",
    "cutting_edge",
    "warm_approachable"
  ],
  "project_type_to_archetype_hints": {
    "b2b_saas": ["cinematic_b2b_dark", "futuristic_product_story"],
    "local_service": ["urgent_local_service", "warm_family_service"],
    "medical_clinic": ["clinical_precision"],
    "luxury_brand": ["luxury_editorial_beauty"],
    "family_business": ["warm_family_service"],
    "tech_product": ["futuristic_product_story", "cinematic_b2b_dark"]
  }
}
```

### File: `backend/app/design_reference.py`

- `load_reference_library() -> dict` — load and validate JSON
- `get_archetype_config(archetype: str) -> dict | None`
- `get_archetype_hints_for_project_type(project_type: str) -> list[str]`
- `get_scene_types_for_archetype(archetype: str) -> list[str]`
- `get_motion_types_for_archetype(archetype: str) -> list[str]`

---

## 2. design_strategy_agent

Chooses design direction based on task and workflow outputs.

### File: `backend/app/agent_prompts.py` — add

```python
DESIGN_STRATEGY_AGENT_PROMPT = """
You are the design_strategy_agent. Choose design direction for a website mockup.
Input: task context, qualifier outputs, offer builder outputs, reviewer recommendation.

Return JSON only:
- project_type: string (b2b_saas|local_service|e_commerce|agency_portfolio|medical_clinic|luxury_brand|family_business|tech_product)
- design_archetype: string (cinematic_b2b_dark|luxury_editorial_beauty|clinical_precision|urgent_local_service|futuristic_product_story|warm_family_service)
- layout_family: string (full_bleed_hero|contained_hero|split_hero|centered_stacked)
- scene_type: string (floating_object_stage|abstract_volumetric_scene|layered_glass_interface|product_pedestal|cinematic_split_hero|trust_first_local_hero|editorial_image_overlap)
- motion_type: string (scroll_chapters|scrub_reveal|pinned_scene_storytelling|layered_parallax|restrained_hover_physics)
- tone_system: string (professional|luxury|clinical|urgent|futuristic|warm)
- conversion_priority: string (lead_capture|call_action|explore_first|trust_first)
- 3d_intensity: string (none|low|medium|high)
- rationale: string (brief explanation)

Rules:
- Match archetype to business type. Do not suggest luxury_editorial_beauty for a plumbing service.
- conversion_priority must align with business goals.
- Output JSON only.
"""
```

### File: `backend/app/design_strategy.py` — NEW

- `run_design_strategy(task: dict, outputs: dict) -> dict` — call LLM with DESIGN_STRATEGY_AGENT_PROMPT, inject reference library hints
- Validates output against design_reference_library

### Database: `task_outputs` — new agent name

- `design_strategy` — store strategy output before layout builder runs

---

## 3. design_layout_builder (evolved)

Consumes strategy output and creates visually distinct layouts.

### File: `backend/app/agent_prompts.py` — extend DESIGN_LAYOUT_BUILDER_PROMPT

Add to prompt context:
- Injected strategy: `design_archetype`, `scene_type`, `motion_type`, `tone_system`, `3d_intensity`
- Reference library excerpt for selected archetype (palette, density, CTA strategy)
- Instruction: "Apply archetype-specific visual system. Do NOT produce a generic template."
- Section order must follow archetype (e.g., trust_strip first for urgent_local_service)

### File: `backend/app/main.py` — modify `generate_design_prompt`

Flow change:
1. Call `design_strategy_agent` first (or reuse cached `design_strategy` from outputs)
2. Save `design_strategy` to task_outputs
3. Pass strategy + reference config to `design_layout_builder`
4. Layout builder prompt receives `strategy` and `reference_config` in system/context

### File: `backend/app/schemas.py` — add

```python
class DesignStrategyOutput(BaseModel):
    project_type: str
    design_archetype: str
    layout_family: str
    scene_type: str
    motion_type: str
    tone_system: str
    conversion_priority: str
    three_d_intensity: str  # 3d_intensity
    rationale: str | None = None
```

---

## 4. visual renderer (frontend upgrade)

Upgrade to support archetype-specific rendering.

### New files

| Path | Purpose |
|------|---------|
| `frontend/src/components/design/archetypes/` | Archetype-specific wrappers |
| `frontend/src/components/design/archetypes/CinematicB2BDark.tsx` | Dark cinematic hero, scroll-chapter feel |
| `frontend/src/components/design/archetypes/LuxuryEditorialBeauty.tsx` | Serif, editorial overlap, soft CTAs |
| `frontend/src/components/design/archetypes/ClinicalPrecision.tsx` | Clean grid, trust-first hero |
| `frontend/src/components/design/archetypes/UrgentLocalService.tsx` | Badges, call CTA prominent |
| `frontend/src/components/design/archetypes/FuturisticProductStory.tsx` | 3D slot placeholders, dynamic density |
| `frontend/src/components/design/archetypes/WarmFamilyService.tsx` | Warm palette, comfortable spacing |
| `frontend/src/components/design/scenes/FloatingObjectStage.tsx` | Hero variant: 3D object slot |
| `frontend/src/components/design/scenes/AbstractVolumetricScene.tsx` | Hero variant: abstract 3D slot |
| `frontend/src/components/design/scenes/LayeredGlassInterface.tsx` | Hero variant: glassmorphism overlay |
| `frontend/src/components/design/scenes/ProductPedestal.tsx` | Hero variant: product on pedestal |
| `frontend/src/components/design/scenes/CinematicSplitHero.tsx` | Hero variant: 50/50 split |
| `frontend/src/components/design/scenes/TrustFirstLocalHero.tsx` | Hero variant: badges + CTA above fold |
| `frontend/src/components/design/scenes/EditorialImageOverlap.tsx` | Hero variant: image overlap layout |
| `frontend/src/components/design/slots/Scene3DSlot.tsx` | Placeholder for WebGL/3D scene (labelled) |
| `frontend/src/components/design/motion/MotionWrapper.tsx` | Wraps sections with motion_type class/data-attrs |
| `frontend/src/lib/designSystems.ts` | Archetype → palette, typography, spacing, radius, shadow, CTA style |

### Data structure: `frontend/src/types/designEngine.ts` — NEW

```typescript
export type DesignArchetype =
  | "cinematic_b2b_dark"
  | "luxury_editorial_beauty"
  | "clinical_precision"
  | "urgent_local_service"
  | "futuristic_product_story"
  | "warm_family_service";

export type SceneType =
  | "floating_object_stage"
  | "abstract_volumetric_scene"
  | "layered_glass_interface"
  | "product_pedestal"
  | "cinematic_split_hero"
  | "trust_first_local_hero"
  | "editorial_image_overlap";

export type MotionType =
  | "scroll_chapters"
  | "scrub_reveal"
  | "pinned_scene_storytelling"
  | "layered_parallax"
  | "restrained_hover_physics";

export interface DesignStrategy {
  project_type: string;
  design_archetype: DesignArchetype;
  layout_family: string;
  scene_type: SceneType;
  motion_type: MotionType;
  tone_system: string;
  conversion_priority: string;
  three_d_intensity: "none" | "low" | "medium" | "high";
  rationale?: string;
}

export interface ArchetypeVisualSystem {
  palette: Record<string, string>;
  typography: { fontHeading: string; fontBody: string };
  density: "compact" | "comfortable" | "spacious" | "editorial" | "structured" | "dynamic";
  radius: Record<string, string>;
  shadowStyle: "soft" | "sharp" | "none" | "dramatic";
  ctaStyle: "primary_urgent" | "soft_invitation" | "clear_action" | "bold_demo";
}
```

### Modify: `frontend/src/types/domain.ts`

Extend `DesignLayout`:
```typescript
export interface DesignLayout {
  // ...existing
  design_strategy?: DesignStrategy;  // NEW
  variant_label?: "A" | "B" | "C";  // NEW for variant generation
}
```

### Modify: `frontend/src/components/design/SectionRenderer.tsx`

- Accept `design_strategy` / `design_archetype` / `scene_type` from layout
- Map `scene_type` → scene component for hero sections
- Map `design_archetype` → `ArchetypeVisualSystem` from `designSystems.ts`
- Render `Scene3DSlot` when `3d_intensity` !== "none" and section has `scene_slot: true`
- Wrap sections in `MotionWrapper` with `motion_type`

### Modify: `frontend/src/components/design/HeroSplit.tsx` (and other hero components)

- Accept `sceneType` and `designArchetype`
- Delegate to scene component (e.g. `CinematicSplitHero`, `TrustFirstLocalHero`) when scene_type matches
- Apply archetype-specific spacing, CTA style, density

---

## 5. Archetype-specific visual systems

### File: `frontend/src/lib/designSystems.ts` — NEW

```typescript
export const ARCHETYPE_SYSTEMS: Record<DesignArchetype, ArchetypeVisualSystem> = {
  cinematic_b2b_dark: {
    palette: { primary: "#3B82F6", background: "#0F172A", surface: "#1E293B", ... },
    typography: { fontHeading: "Inter", fontBody: "Inter" },
    density: "spacious",
    radius: { card: "0.5rem", button: "0.375rem", input: "0.375rem" },
    shadowStyle: "dramatic",
    ctaStyle: "primary_urgent"
  },
  luxury_editorial_beauty: { ... },
  clinical_precision: { ... },
  urgent_local_service: { ... },
  futuristic_product_story: { ... },
  warm_family_service: { ... }
};
```

---

## 6. Variant generation

### Backend: `backend/app/main.py` — modify `/tasks/{task_id}/design`

Add query param: `variant: str | None = None` (A | B | C)

- If variant provided: instruct layout builder to produce that variant (different layout_family, scene_type, or content emphasis)
- Store `variant_label` in design_layout response

### Backend: `backend/app/agent_prompts.py`

Add to DESIGN_LAYOUT_BUILDER_PROMPT context:
- When variant A: "Prefer layout_family X, scene_type Y"
- When variant B: "Prefer layout_family Z, scene_type W"
- When variant C: "Prefer alternative composition…"

### Frontend: `frontend/src/lib/api.ts`

```typescript
export async function generateDesignLayout(input: {
  taskId: string;
  variant?: "A" | "B" | "C";
}): Promise<DesignLayoutResponse>
```

### Frontend: `frontend/src/components/DesignStudio.tsx`

- Add Variant A / B / C buttons before "Generate Design"
- Pass `variant` to API when generating

---

## 7. File & structure summary

### New backend files

| File | Purpose |
|------|---------|
| `backend/app/data/design_reference_library.json` | Curated design reference dataset |
| `backend/app/design_reference.py` | Load and query reference library |
| `backend/app/design_strategy.py` | Run design_strategy_agent |

### Modified backend files

| File | Changes |
|------|---------|
| `backend/app/agent_prompts.py` | Add DESIGN_STRATEGY_AGENT_PROMPT, extend DESIGN_LAYOUT_BUILDER_PROMPT with strategy context |
| `backend/app/main.py` | Add design_strategy step before layout; add `variant` param to `/design` |
| `backend/app/schemas.py` | Add DesignStrategyOutput |

### New frontend files

| File | Purpose |
|------|---------|
| `frontend/src/types/designEngine.ts` | DesignArchetype, SceneType, MotionType, DesignStrategy |
| `frontend/src/lib/designSystems.ts` | Archetype → visual system mapping |
| `frontend/src/components/design/archetypes/*.tsx` | 6 archetype wrappers |
| `frontend/src/components/design/scenes/*.tsx` | 7 scene-type hero variants |
| `frontend/src/components/design/slots/Scene3DSlot.tsx` | 3D placeholder |
| `frontend/src/components/design/motion/MotionWrapper.tsx` | Motion system wrapper |

### Modified frontend files

| File | Changes |
|------|---------|
| `frontend/src/types/domain.ts` | Add design_strategy, variant_label to DesignLayout |
| `frontend/src/components/design/SectionRenderer.tsx` | Use strategy, scene, archetype systems |
| `frontend/src/components/design/HeroSplit.tsx` | Scene delegation, archetype styles |
| `frontend/src/components/DesignStudio.tsx` | Variant A/B/C buttons |
| `frontend/src/lib/api.ts` | variant param in generateDesignLayout |

---

## 8. Business appropriateness

- **design_strategy_agent prompt** must explicitly restrict: "Do NOT suggest luxury_editorial_beauty for plumbing/emergency services. Do NOT suggest urgent_local_service for B2B enterprise software."
- **design_reference_library** `project_type_to_archetype_hints` constrains valid matches
- **design_layout_builder** receives strategy; prompt states: "Design must match business type. No random flashy effects. Respect conversion_priority and tone_system."

---

## 9. Execution order

1. Create `design_reference_library.json` and `design_reference.py`
2. Add `design_strategy_agent` and `design_strategy.py`
3. Wire design_strategy into `main.py` `/design` flow
4. Extend layout builder prompt to consume strategy
5. Add frontend types, `designSystems.ts`, scene/archetype components
6. Upgrade SectionRenderer and Hero components
7. Add variant support (backend + frontend)
