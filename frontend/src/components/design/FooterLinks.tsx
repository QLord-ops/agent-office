"use client";

import { DesignSystem, SectionContent } from "@/types/domain";

interface FooterLinksProps {
  content: SectionContent;
  designSystem?: DesignSystem;
}

export default function FooterLinks({ content, designSystem }: FooterLinksProps) {
  const muted = designSystem?.colors?.muted ?? designSystem?.colors?.text_muted ?? "#94A3B8";
  const primary = designSystem?.colors?.primary ?? "#06B6D4";

  const columns = content.columns ?? [
    { title: "Product", links: ["Features", "Pricing", "FAQ"] },
    { title: "Company", links: ["About", "Blog", "Careers"] },
    { title: "Legal", links: ["Privacy", "Terms"] }
  ];

  return (
    <footer
      className="px-12 py-12"
      style={{ background: "#0B1220" }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-12">
        {columns.map((col, i) => (
          <div key={i}>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
              {col.title || "Links"}
            </h4>
            <ul className="space-y-2">
              {(col.links ?? []).map((link, j) => {
                const label = typeof link === "string" ? link : (link as { label?: string; url?: string })?.label ?? "";
                const url = typeof link === "object" && link !== null && "url" in link ? (link as { url?: string }).url : undefined;
                return (
                  <li key={j}>
                    {url ? (
                      <a href={url} className="text-sm hover:underline" style={{ color: muted }}>
                        {label}
                      </a>
                    ) : (
                      <span className="text-sm hover:underline" style={{ color: muted }}>
                        {label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-8 border-t border-slate-700/50 pt-6 text-center text-xs" style={{ color: muted }}>
        {content.copyright || `© ${new Date().getFullYear()} All rights reserved.`}
      </p>
    </footer>
  );
}
