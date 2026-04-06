"use client";

import { DesignSystem, SectionContent } from "@/types/domain";

interface EmergencyCalloutProps {
  content: SectionContent;
  designSystem?: DesignSystem;
}

export default function EmergencyCallout({ content, designSystem }: EmergencyCalloutProps) {
  const primary = designSystem?.colors?.primary ?? "#06B6D4";
  const accent = designSystem?.colors?.accent ?? "#22D3EE";

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-6 rounded-xl border-2 px-8 py-6"
      style={{
        borderColor: accent,
        background: "linear-gradient(135deg, rgba(6,182,212,0.1) 0%, rgba(34,211,238,0.05) 100%)"
      }}
    >
      <div>
        <h3 className="text-xl font-bold" style={{ color: "#F8FAFC" }}>
          {content.headline || "Need help right now?"}
        </h3>
        <p className="mt-1 text-sm text-slate-400">{content.urgency || "24/7 available"}</p>
      </div>
      <button
        type="button"
        className="whitespace-nowrap px-6 py-3 font-semibold text-white transition hover:opacity-90"
        style={{
          background: primary,
          borderRadius: designSystem?.radius?.button ?? "0.5rem"
        }}
      >
        {content.cta || "Call Now"}
      </button>
    </div>
  );
}
