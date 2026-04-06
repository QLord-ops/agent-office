"use client";

import { DesignSystem, SectionContent } from "@/types/domain";

interface TestimonialsCardsProps {
  content: SectionContent;
  designSystem?: DesignSystem;
}

export default function TestimonialsCards({ content, designSystem }: TestimonialsCardsProps) {
  const primary = designSystem?.colors?.primary ?? "#06B6D4";
  const surface = designSystem?.colors?.surface ?? designSystem?.colors?.background ?? "#0F172A";
  const text = designSystem?.colors?.text ?? "#F8FAFC";
  const muted = designSystem?.colors?.muted ?? designSystem?.colors?.text_muted ?? "#94A3B8";
  const cardRadius = designSystem?.radius?.card ?? "0.75rem";

  const testimonials = content.testimonials ?? [
    { quote: "Outstanding service and support.", author: "Jane Doe", role: "CEO, Acme Inc" },
    { quote: "Exceeded our expectations.", author: "John Smith", role: "CTO, Tech Co" },
    { quote: "Highly recommend for anyone.", author: "Alex Brown", role: "Founder" }
  ];

  return (
    <div
      className="px-12 py-16"
      style={{ background: surface }}
    >
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="mb-2 text-3xl font-bold" style={{ color: text }}>
          {content.title || "What Our Clients Say"}
        </h2>
        <p className="mb-12" style={{ color: muted }}>
          Real stories from real customers
        </p>
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-600/40 bg-slate-800/30 p-6"
            style={{ borderRadius: cardRadius }}
          >
            <div className="mb-4 text-4xl" style={{ color: primary }}>
              "
            </div>
            <p className="mb-4 text-slate-200">
              {t.quote || "Great experience."}
            </p>
            <p className="font-semibold" style={{ color: text }}>
              {t.author || "Client"}
            </p>
            <p className="text-sm" style={{ color: muted }}>
              {t.role || "Customer"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
