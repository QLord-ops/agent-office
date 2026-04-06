"use client";

import { DesignSystem, SectionContent } from "@/types/domain";

interface ContactFormProps {
  content: SectionContent;
  designSystem?: DesignSystem;
}

export default function ContactForm({ content, designSystem }: ContactFormProps) {
  const primary = designSystem?.colors?.primary ?? "#06B6D4";
  const surface = designSystem?.colors?.surface ?? designSystem?.colors?.background ?? "#0F172A";
  const text = designSystem?.colors?.text ?? "#F8FAFC";
  const muted = designSystem?.colors?.muted ?? designSystem?.colors?.text_muted ?? "#94A3B8";
  const inputRadius = designSystem?.radius?.input ?? "0.5rem";
  const buttonRadius = designSystem?.radius?.button ?? "0.5rem";

  const fields = content.fields ?? [
    { name: "name", type: "text", placeholder: "Your Name" },
    { name: "email", type: "email", placeholder: "your@email.com" },
    { name: "message", type: "textarea", placeholder: "Your message..." }
  ];

  return (
    <div
      className="px-12 py-16"
      style={{ background: surface }}
    >
      <div className="mx-auto max-w-xl">
        <h2 className="mb-2 text-3xl font-bold" style={{ color: text }}>
          {content.title || "Get in Touch"}
        </h2>
        <p className="mb-8" style={{ color: muted }}>
          {content.subtitle || "Fill out the form and we'll get back to you soon."}
        </p>
        <div className="space-y-4">
          {fields.map((field, i) => (
            <div key={i}>
              {field.type === "textarea" ? (
                <textarea
                  readOnly
                  placeholder={field.placeholder}
                  rows={4}
                  className="w-full border border-slate-600 bg-slate-800/50 px-4 py-3 text-slate-200 placeholder-slate-500 outline-none"
                  style={{ borderRadius: inputRadius }}
                />
              ) : (
                <input
                  readOnly
                  type={field.type || "text"}
                  placeholder={field.placeholder}
                  className="w-full border border-slate-600 bg-slate-800/50 px-4 py-3 text-slate-200 placeholder-slate-500 outline-none"
                  style={{ borderRadius: inputRadius }}
                />
              )}
            </div>
          ))}
          <button
            type="button"
            className="w-full py-3 font-semibold text-white transition hover:opacity-90"
            style={{
              background: primary,
              borderRadius: buttonRadius
            }}
          >
            {content.submit_label || "Send Message"}
          </button>
        </div>
      </div>
    </div>
  );
}
