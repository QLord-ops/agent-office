"use client";

import { DesignSystem, SectionContent } from "@/types/domain";

interface ServicesGridProps {
  content: SectionContent;
  designSystem?: DesignSystem;
}

const ICON_MAP: Record<string, string> = {
  check: "✓",
  star: "★",
  shield: "🛡",
  gear: "⚙",
  bolt: "⚡",
  heart: "♥",
  default: "◆"
};

function getIcon(icon?: string) {
  if (!icon) return ICON_MAP.default;
  const key = String(icon).toLowerCase().replace(/\s/g, "");
  return ICON_MAP[key] ?? ICON_MAP.default;
}

export default function ServicesGrid({ content, designSystem }: ServicesGridProps) {
  const primary = designSystem?.colors?.primary ?? "#06B6D4";
  const surface = designSystem?.colors?.surface ?? designSystem?.colors?.background ?? "#0F172A";
  const text = designSystem?.colors?.text ?? "#F8FAFC";
  const muted = designSystem?.colors?.muted ?? designSystem?.colors?.text_muted ?? "#94A3B8";
  const cardRadius = designSystem?.radius?.card ?? "0.75rem";
  const cardGap = designSystem?.spacing?.card_gap ?? "1.5rem";

  const cards = content.cards ?? [
    { title: "Service One", description: "Professional solution for your needs.", icon: "gear" },
    { title: "Service Two", description: "Fast and reliable delivery.", icon: "bolt" },
    { title: "Service Three", description: "Expert support every step.", icon: "shield" }
  ];

  return (
    <div
      className="px-12 py-16"
      style={{ background: surface }}
    >
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="mb-2 text-3xl font-bold" style={{ color: text }}>
          {content.title || "Our Services"}
        </h2>
        <p className="mb-12" style={{ color: muted }}>
          {content.subtitle || "Everything you need to succeed"}
        </p>
      </div>
      <div
        className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3"
        style={{ gap: cardGap }}
      >
        {cards.map((card, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-600/40 bg-slate-800/30 p-6 shadow-lg transition hover:border-cyan-500/40"
            style={{ borderRadius: cardRadius }}
          >
            <div
              className="mb-4 inline-flex h-12 w-12 items-center justify-center text-2xl"
              style={{ color: primary }}
            >
              {getIcon(card.icon)}
            </div>
            <h3 className="mb-2 text-xl font-semibold" style={{ color: text }}>
              {card.title || `Service ${i + 1}`}
            </h3>
            <p className="text-sm" style={{ color: muted }}>
              {card.description || "Professional service description."}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
