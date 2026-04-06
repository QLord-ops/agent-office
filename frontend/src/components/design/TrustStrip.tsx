"use client";

import { DesignSystem, SectionContent } from "@/types/domain";

interface TrustStripProps {
  content: SectionContent;
  designSystem?: DesignSystem;
}

export default function TrustStrip({ content, designSystem }: TrustStripProps) {
  const primary = designSystem?.colors?.primary ?? "#06B6D4";
  const bg = designSystem?.colors?.background ?? "#0F172A";
  const muted = designSystem?.colors?.muted ?? designSystem?.colors?.text_muted ?? "#94A3B8";

  const badges = content.badges ?? [
    "✓ SSL Secured",
    "★ 5-Star Rated",
    "🛡 Trusted Partner",
    "24/7 Support"
  ];

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-8 border-y border-slate-700/50 px-12 py-8"
      style={{ background: bg }}
    >
      {badges.map((badge, i) => (
        <div key={i} className="flex items-center gap-2">
          <span
            className="text-sm font-medium"
            style={{ color: primary }}
          >
            {badge}
          </span>
        </div>
      ))}
      {content.logos_hint ? (
        <span className="text-xs" style={{ color: muted }}>
          {content.logos_hint}
        </span>
      ) : null}
    </div>
  );
}
