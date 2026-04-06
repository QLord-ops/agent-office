"use client";

import {
  DesignLayoutSection,
  DesignLayoutBlock,
  DesignSystem
} from "@/types/domain";

import ContactForm from "./ContactForm";
import EmergencyCallout from "./EmergencyCallout";
import FooterLinks from "./FooterLinks";
import HeroSplit from "./HeroSplit";
import ImageSection from "./ImageSection";
import ServicesGrid from "./ServicesGrid";
import TestimonialsCards from "./TestimonialsCards";
import TrustStrip from "./TrustStrip";

interface SectionRendererProps {
  section: DesignLayoutSection;
  designSystem?: DesignSystem;
  selected?: boolean;
  onClick?: () => void;
}

function BlockPreview({ block }: { block: DesignLayoutBlock }) {
  if (block.type === "heading") {
    return (
      <div className="rounded border border-slate-600/60 bg-slate-800/30 p-3">
        <p className="text-xl font-bold text-slate-100">{block.title || "Heading"}</p>
        {block.subtitle ? <p className="mt-1 text-sm text-slate-300">{block.subtitle}</p> : null}
      </div>
    );
  }
  if (block.type === "cta_group") {
    return (
      <div className="rounded border border-slate-600/60 bg-slate-800/30 p-3">
        <div className="flex gap-2">
          {(block.ctas ?? ["Primary CTA", "Secondary CTA"]).map((cta, i) => {
            const label = typeof cta === "string" ? cta : (cta as { label?: string })?.label ?? "";
            return (
              <span
                key={typeof cta === "string" ? cta : i}
                className="rounded bg-cyan-500/20 px-2 py-1 text-xs font-semibold text-cyan-100"
              >
                {label}
              </span>
            );
          })}
        </div>
      </div>
    );
  }
  if (block.type === "card_grid" || block.type === "testimonial_row") {
    const items = block.items ?? ["Card A", "Card B", "Card C"];
    return (
      <div className="grid grid-cols-3 gap-2">
        {items.slice(0, 3).map((item, i) => {
          const text = typeof item === "string" ? item : (item as { label?: string })?.label ?? "";
          return (
            <div key={typeof item === "string" ? item : i} className="rounded border border-slate-600/60 bg-slate-800/30 p-2">
              <p className="text-xs text-slate-200">{text}</p>
            </div>
          );
        })}
      </div>
    );
  }
  if (block.type === "form") {
    return (
      <div className="rounded border border-slate-600/60 bg-slate-800/30 p-3">
        <div className="space-y-2">
          <div className="h-8 rounded border border-slate-600/60 bg-slate-900/50" />
          <div className="h-8 rounded border border-slate-600/60 bg-slate-900/50" />
          <div className="h-14 rounded border border-slate-600/60 bg-slate-900/50" />
          <div className="h-8 w-40 rounded bg-cyan-500/30" />
        </div>
      </div>
    );
  }
  if (block.type === "image") {
    return (
      <div className="h-40 rounded border border-slate-600/60 bg-gradient-to-br from-slate-700 to-slate-800 p-3">
        <p className="text-xs text-slate-300">{block.image_hint || "Image area"}</p>
      </div>
    );
  }
  return (
    <div className="rounded border border-slate-600/60 bg-slate-800/30 p-3">
      {block.title ? <p className="text-sm font-semibold text-slate-100">{block.title}</p> : null}
      {block.text ? <p className="mt-1 text-xs text-slate-300">{block.text}</p> : null}
    </div>
  );
}

const COMPONENT_MAP: Record<string, React.ComponentType<{ content: DesignLayoutSection["content"]; designSystem?: DesignSystem }>> = {
  hero_split: HeroSplit,
  services_grid_cards: ServicesGrid,
  testimonials_cards: TestimonialsCards,
  contact_form: ContactForm,
  trust_strip: TrustStrip,
  footer_links: FooterLinks,
  emergency_callout: EmergencyCallout,
  image: ImageSection
};

export default function SectionRenderer({ section, designSystem, selected, onClick }: SectionRendererProps) {
  const componentType = (section.component_type ?? "").toLowerCase().replace(/\s/g, "_");
  const ContentComponent = componentType ? COMPONENT_MAP[componentType] : null;
  const hasContent = section.content && Object.keys(section.content).length > 0;

  if (ContentComponent && (hasContent || ["hero_split", "services_grid_cards", "testimonials_cards", "contact_form", "trust_strip"].includes(componentType))) {
    return (
      <section
        onClick={onClick}
        className={`cursor-pointer outline-none ${selected ? "ring-2 ring-cyan-500/50 ring-offset-2 ring-offset-transparent" : ""}`}
        tabIndex={0}
      >
        <ContentComponent
          content={section.content ?? {}}
          designSystem={designSystem}
        />
      </section>
    );
  }

  return (
    <section
      onClick={onClick}
      className={`cursor-pointer border-b border-slate-700/60 p-6 ${selected ? "bg-cyan-500/10" : "bg-slate-900/20"}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-lg font-semibold text-slate-100">{section.name}</h4>
        <span className="text-xs text-slate-400">{section.purpose || ""}</span>
      </div>
      <div className="space-y-2">
        {(section.blocks ?? []).map((block) => (
          <BlockPreview key={block.id} block={block} />
        ))}
        {(!section.blocks || section.blocks.length === 0) && (
          <div className="rounded border border-slate-600/60 bg-slate-800/30 p-4">
            <p className="text-sm text-slate-400">No content</p>
          </div>
        )}
      </div>
    </section>
  );
}
