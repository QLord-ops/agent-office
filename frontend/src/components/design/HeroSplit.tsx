"use client";

import { DesignSystem, SectionContent } from "@/types/domain";

interface HeroSplitProps {
  content: SectionContent;
  designSystem?: DesignSystem;
}

export default function HeroSplit({ content, designSystem }: HeroSplitProps) {
  const primary = designSystem?.colors?.primary ?? "#06B6D4";
  const bg = designSystem?.colors?.background ?? "#0F172A";
  const text = designSystem?.colors?.text ?? "#F8FAFC";
  const muted = designSystem?.colors?.muted ?? designSystem?.colors?.text_muted ?? "#94A3B8";
  const radius = designSystem?.radius?.button ?? "0.5rem";
  const fontHeading = designSystem?.typography?.font_heading ?? designSystem?.typography?.heading_font ?? "Inter";
  const h1Size = designSystem?.typography?.h1_size ?? designSystem?.typography?.heading_size ?? "2.5rem";

  return (
    <div
      className="flex min-h-[420px] flex-col-reverse items-center gap-8 px-12 py-16 md:flex-row md:gap-16"
      style={{ background: bg }}
    >
      <div className="flex flex-1 flex-col justify-center gap-6 text-center md:text-left">
        <h1
          className="font-bold leading-tight"
          style={{
            fontFamily: fontHeading,
            fontSize: h1Size,
            color: text
          }}
        >
          {content.headline || "Transform Your Business Today"}
        </h1>
        <p
          className="max-w-xl text-lg"
          style={{ color: muted }}
        >
          {content.subheadline || "Professional services tailored to your needs. Get started in minutes."}
        </p>
        <div className="flex flex-wrap justify-center gap-4 md:justify-start">
          <button
            type="button"
            className="px-6 py-3 font-semibold text-white shadow-lg transition hover:opacity-90"
            style={{
              background: primary,
              borderRadius: radius
            }}
          >
            {content.primary_cta || "Get Started"}
          </button>
          <button
            type="button"
            className="border px-6 py-3 font-semibold transition hover:bg-white/5"
            style={{
              borderColor: primary,
              color: primary,
              borderRadius: radius
            }}
          >
            {content.secondary_cta || "Learn More"}
          </button>
        </div>
      </div>
      <div
        className="flex flex-1 items-center justify-center rounded-xl bg-gradient-to-br from-slate-700/50 to-slate-800/50 p-8"
        style={{ minHeight: 280 }}
      >
        <span className="text-sm text-slate-400">{content.image_hint || "Hero image"}</span>
      </div>
    </div>
  );
}
