"use client";

import { DesignSystem, SectionContent } from "@/types/domain";

interface ImageSectionProps {
  content: SectionContent;
  designSystem?: DesignSystem;
}

export default function ImageSection({ content }: ImageSectionProps) {
  return (
    <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-700/50 to-slate-800/50">
      <div className="text-center">
        <p className="text-sm text-slate-400">{content.src_hint || content.image_hint || "Image"}</p>
        {content.caption ? (
          <p className="mt-2 text-xs text-slate-500">{content.caption}</p>
        ) : null}
      </div>
    </div>
  );
}
