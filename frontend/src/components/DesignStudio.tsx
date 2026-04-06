"use client";

import { useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

import SectionRenderer from "@/components/design/SectionRenderer";
import { ArtboardKind, DesignLayout, DesignLayoutSection } from "@/types/domain";

interface DesignStudioProps {
  taskId: string | null;
  layout: DesignLayout | null;
  loading: boolean;
  error: string | null;
  onGenerateDesign: () => void;
}

export default function DesignStudio({
  taskId,
  layout,
  loading,
  error,
  onGenerateDesign
}: DesignStudioProps) {
  const [artboardKind, setArtboardKind] = useState<ArtboardKind>("desktop");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const artboardRef = useRef<HTMLDivElement | null>(null);

  const artboard = layout?.artboards?.[artboardKind] ?? null;
  const sections = artboard?.sections ?? [];
  const selectedSection =
    sections.find((section) => section.id === selectedSectionId) ?? sections[0] ?? null;

  const artboardScale = useMemo(() => {
    if (!artboard) return 1;
    if (artboardKind === "mobile") return 0.62;
    if (artboardKind === "tablet") return 0.56;
    return 0.45;
  }, [artboard, artboardKind]);

  async function handleDownloadPng() {
    if (!artboardRef.current || !layout || !taskId) return;
    const dataUrl = await toPng(artboardRef.current, {
      cacheBust: true,
      backgroundColor: "#0B1220",
      pixelRatio: 2
    });
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `design-studio-${taskId.slice(0, 8)}-${artboardKind}.png`;
    link.click();
  }

  async function handleDownloadPdf() {
    if (!artboardRef.current || !layout || !taskId) return;
    const dataUrl = await toPng(artboardRef.current, {
      cacheBust: true,
      backgroundColor: "#0B1220",
      pixelRatio: 2
    });
    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const imgProps = pdf.getImageProperties(dataUrl);
    const pdfWidth = pdf.internal.pageSize.getWidth() - 40;
    const ratio = imgProps.height / imgProps.width;
    const pdfHeight = pdfWidth * ratio;
    pdf.addImage(dataUrl, "PNG", 20, 20, pdfWidth, Math.min(pdfHeight, 780));
    pdf.save(`design-studio-${taskId.slice(0, 8)}-${artboardKind}.pdf`);
  }

  function handleDownloadJson() {
    if (!layout || !taskId) return;
    const blob = new Blob([JSON.stringify(layout, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `design-layout-${taskId.slice(0, 8)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-xl border border-aionex-border bg-aionex-panel/60 p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-cyan-200">
        Design Studio
      </h3>

      <div className="mb-3 flex flex-wrap items-center gap-2 rounded border border-aionex-border/70 bg-[#0D1426] p-2">
        {layout ? (
          <span className="text-xs text-emerald-300">Design generated automatically</span>
        ) : (
          <button
            type="button"
            onClick={onGenerateDesign}
            disabled={loading || !taskId}
            className="rounded border border-cyan-300/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Generating..." : "Generate Design"}
          </button>
        )}

        <div className="ml-1 flex gap-1">
          {(["desktop", "tablet", "mobile"] as ArtboardKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setArtboardKind(kind)}
              className={`rounded px-2 py-1 text-xs ${artboardKind === kind ? "bg-cyan-500/20 text-cyan-100" : "bg-[#0B1020] text-slate-300"}`}
            >
              {kind[0].toUpperCase() + kind.slice(1)}
            </button>
          ))}
        </div>

        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={() => void handleDownloadPng()}
            disabled={!layout}
            className="rounded border border-aionex-border px-2 py-1 text-[11px] text-slate-200 transition hover:border-cyan-300/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Download PNG
          </button>
          <button
            type="button"
            onClick={() => void handleDownloadPdf()}
            disabled={!layout}
            className="rounded border border-aionex-border px-2 py-1 text-[11px] text-slate-200 transition hover:border-cyan-300/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Download PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            disabled={!layout}
            className="rounded border border-aionex-border px-2 py-1 text-[11px] text-slate-200 transition hover:border-cyan-300/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Download JSON
          </button>
        </div>
      </div>

      {error ? (
        <p className="mb-3 rounded border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {error}
        </p>
      ) : null}

      {!layout || !artboard ? (
        <div className="rounded border border-aionex-border/70 bg-[#0D1426] p-4 text-sm text-slate-400">
          Generate design to open Figma-like preview.
        </div>
      ) : (
        <div className="grid grid-cols-[220px_1fr_260px] gap-3">
          <aside className="rounded border border-aionex-border/70 bg-[#0D1426] p-2">
            <p className="mb-2 text-[11px] uppercase tracking-wide text-slate-400">Layers</p>
            <div className="space-y-1">
              {sections.map((section, index) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setSelectedSectionId(section.id)}
                  className={`block w-full rounded px-2 py-1 text-left text-xs ${selectedSection?.id === section.id ? "bg-cyan-500/15 text-cyan-100" : "text-slate-300 hover:bg-[#121d34]"}`}
                >
                  {index + 1}. {section.name}
                </button>
              ))}
            </div>
          </aside>

          <div className="overflow-auto rounded border border-aionex-border/70 bg-[#0D1426] p-4">
            <div className="mx-auto origin-top" style={{ transform: `scale(${artboardScale})` }}>
              <div
                ref={artboardRef}
                className="overflow-hidden rounded-xl border border-aionex-border"
                style={{
                  width: `${artboard.width}px`,
                  background: artboard.background || "#0B1220"
                }}
              >
                {sections.map((section) => (
                  <SectionRenderer
                    key={section.id}
                    section={section}
                    designSystem={layout.design_system}
                    selected={selectedSection?.id === section.id}
                    onClick={() => setSelectedSectionId(section.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          <aside className="rounded border border-aionex-border/70 bg-[#0D1426] p-2">
            <p className="mb-2 text-[11px] uppercase tracking-wide text-slate-400">Inspect</p>
            {!selectedSection ? (
              <p className="text-xs text-slate-400">Select a layer.</p>
            ) : (
              <div className="space-y-2 text-xs text-slate-300">
                <p>
                  <span className="text-slate-500">Section:</span> {selectedSection.name}
                </p>
                {selectedSection.component_type ? (
                  <p>
                    <span className="text-slate-500">Component:</span>{" "}
                    {selectedSection.component_type}
                  </p>
                ) : null}
                <p>
                  <span className="text-slate-500">Blocks:</span>{" "}
                  {selectedSection.blocks?.length ?? 0}
                </p>
                <p>
                  <span className="text-slate-500">Purpose:</span>{" "}
                  {selectedSection.purpose || "n/a"}
                </p>
                {selectedSection.blocks && selectedSection.blocks.length > 0 ? (
                  <div className="rounded bg-[#0B1020] p-2">
                    <p className="mb-1 text-[10px] uppercase text-slate-500">Block types</p>
                    <ul className="space-y-0.5">
                      {selectedSection.blocks.map((block) => (
                        <li key={block.id}>- {block.type}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
