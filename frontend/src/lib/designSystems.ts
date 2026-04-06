import type { DesignDirectorOutput, DesignSystem } from "@/types/domain";

/**
 * Maps design_director palette_family + typography_mode + archetype to actual DesignSystem.
 * Used by SectionRenderer when design_director is present.
 */
export function resolveDesignSystem(
  base: DesignSystem | undefined,
  director: DesignDirectorOutput | undefined
): DesignSystem {
  if (!director?.design_archetype) return base ?? {};

  const archetype = director.design_archetype;
  const paletteFamily = director.palette_family ?? "dark_premium";
  const typographyMode = director.typography_mode ?? "sans_bold";

  const palettes: Record<string, Partial<DesignSystem["colors"]>> = {
    urgent_warm: {
      primary: "#DC2626",
      background: "#FFFBF5",
      surface: "#FFF7ED",
      text: "#1F2937",
      muted: "#78716C"
    },
    luxury_neutral: {
      primary: "#8B7355",
      background: "#FAF9F7",
      surface: "#F5F3F0",
      text: "#292524",
      muted: "#78716C"
    },
    clinical_blue: {
      primary: "#0891B2",
      background: "#FFFFFF",
      surface: "#F0FDFA",
      text: "#0F172A",
      muted: "#64748B"
    },
    dark_premium: {
      primary: "#3B82F6",
      background: "#0F172A",
      surface: "#1E293B",
      text: "#F8FAFC",
      muted: "#94A3B8"
    }
  };

  const typographyMap: Record<string, Partial<DesignSystem["typography"]>> = {
    system_compact: { font_heading: "system-ui", font_body: "system-ui", h1_size: "2rem", body_size: "0.9375rem" },
    serif_editorial: { font_heading: "Georgia", font_body: "Georgia", h1_size: "2.75rem", body_size: "1.0625rem" },
    sans_clean: { font_heading: "Inter", font_body: "Inter", h1_size: "2.25rem", body_size: "1rem" },
    sans_bold: { font_heading: "Inter", font_body: "Inter", h1_size: "2.5rem", body_size: "1rem" }
  };

  const densityMap: Record<string, Partial<DesignSystem["spacing"]>> = {
    compact: { section_padding: "2.5rem", card_gap: "1rem", element_gap: "0.5rem" },
    comfortable: { section_padding: "3.5rem", card_gap: "1.5rem", element_gap: "0.75rem" },
    spacious: { section_padding: "4rem", card_gap: "2rem", element_gap: "1rem" },
    editorial: { section_padding: "5rem", card_gap: "2.5rem", element_gap: "1rem" }
  };

  const palette = palettes[paletteFamily] ?? palettes.dark_premium;
  const typo = typographyMap[typographyMode] ?? typographyMap.sans_bold;
  const density = densityMap[director.density ?? "spacious"] ?? densityMap.spacious;

  return {
    colors: { ...base?.colors, ...palette },
    typography: { ...base?.typography, ...typo },
    spacing: { ...base?.spacing, ...density },
    radius: base?.radius ?? {}
  };
}
