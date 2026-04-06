# Design Director Agent — Implementation Guide

## 1. Where the new agent is added

**Workflow position:** After `reviewer`, before `_complete_task`.

**File:** `backend/app/orchestrator.py`

```python
async def _run_workflow(self, task: Task) -> None:
    ...
    reviewer_output = await self._phase_review(...)
    await self._phase_design_director(...)  # ← NEW: runs after reviewer
    await self._complete_task(task)
```

**Design rendering flow:** When user clicks **Generate Design** (`POST /tasks/{task_id}/design`), the layout builder consumes `design_director` output from `task_outputs`.

---

## 2. JSON output from design_director_agent

The agent returns JSON with these keys:

```json
{
  "design_archetype": "urgent_local_service|luxury_beauty_editorial|clinical_precision|premium_b2b_dark",
  "layout_family": "full_bleed_hero|contained_hero|split_hero|centered_stacked",
  "hero_variant": "split_balanced|split_emphasis_left|trust_first_compact|editorial_full_bleed",
  "services_variant": "grid_cards|grid_minimal|list_detail",
  "testimonials_variant": "cards_grid|carousel_quote|minimal_quotes",
  "contact_variant": "form_centered|form_split|form_minimal",
  "trust_variant": "badge_row|logo_strip|compact_badges",
  "visual_mood": "urgent_reassuring|refined_elegant|clinical_trustworthy|professional_authoritative",
  "density": "compact|comfortable|spacious|editorial",
  "cta_style": "immediate_call|soft_invitation|clear_action|bold_primary",
  "palette_family": "urgent_warm|luxury_neutral|clinical_blue|dark_premium",
  "typography_mode": "system_compact|serif_editorial|sans_clean|sans_bold"
}
```

---

## 3. Files that define archetypes and variants

| File | Purpose |
|------|---------|
| `backend/app/design_config.py` | All supported archetypes, layout families, and component variants |
| `backend/app/agent_prompts.py` | `build_design_director_prompt()` – builds prompt with config values |
| `backend/app/orchestrator.py` | `_phase_design_director()` – runs agent and saves output |

### design_config.py structure

- `DESIGN_ARCHETYPES` — 4 archetypes
- `LAYOUT_FAMILIES` — 4 layout families
- `HERO_VARIANTS`, `SERVICES_VARIANTS`, `TESTIMONIALS_VARIANTS`, `CONTACT_VARIANTS`, `TRUST_VARIANTS`
- `VISUAL_MOODS`, `DENSITY_OPTIONS`, `CTA_STYLES`, `PALETTE_FAMILIES`, `TYPOGRAPHY_MODES`
- `PROJECT_TYPE_TO_ARCHETYPE` — anti‑repetition hints
- `ARCHETYPE_DEFAULTS` — default variants per archetype
- `infer_archetype_hint(title, details)` — infers preferred archetype from task text
- `normalize_design_director(raw)` — validates and normalizes LLM output

---

## 4. How the renderer maps agent decisions to visual output

**Frontend types:** `frontend/src/types/domain.ts` — extend `DesignLayout` with `design_director?: DesignDirectorOutput`

**Mapping logic:** `frontend/src/components/design/SectionRenderer.tsx` and variant components.

| Agent field | Used by |
|-------------|---------|
| `design_archetype` | Palette, typography, density from `designSystems.ts` |
| `hero_variant` | Hero component selection |
| `services_variant` | ServicesGrid variant |
| `testimonials_variant` | TestimonialsCards variant |
| `contact_variant` | ContactForm variant |
| `trust_variant` | TrustStrip variant |
| `palette_family` | Color palette override |
| `typography_mode` | Font choice |
| `density` | Spacing scale |

**Component variant mapping:**

- `hero_split` + `hero_variant` → `HeroSplitTrustFirst` | `HeroSplitEditorial` | etc.
- `services_grid_cards` + `services_variant` → `ServicesGridCards` | `ServicesGridMinimal` | `ServicesGridList`
- `trust_strip` + `trust_variant` → `TrustStripBadges` | `TrustStripLogos` | `TrustStripCompact`
- `testimonials_cards` + `testimonials_variant` → `TestimonialsCards` | `TestimonialsCarousel` | `TestimonialsMinimal`
- `contact_form` + `contact_variant` → `ContactFormCentered` | `ContactFormSplit` | `ContactFormMinimal`

---

## 5. Integration points

1. **main.py** — `POST /tasks/{task_id}/design`:
   - Reads `design_director` from `outputs` (or runs it if missing).
   - Passes `design_director` into the layout builder context.
   - Includes `design_director` in `DesignLayoutResponse`.

2. **database** — `task_outputs` stores `design_director` under agent name `design_director`.

3. **Frontend** — `DesignStudio` and `SectionRenderer` receive `design_director` via `layout.design_director` and select variants accordingly.
