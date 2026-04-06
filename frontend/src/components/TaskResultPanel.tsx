"use client";

import { jsPDF } from "jspdf";

import {
  ClientProposal,
  DesignBrief,
  DesignLayout,
  TaskDetailResponse
} from "@/types/domain";
import { formatTimestampHHmmss } from "@/lib/time";
import DesignStudio from "@/components/DesignStudio";

interface TaskResultPanelProps {
  loading: boolean;
  error: string | null;
  data: TaskDetailResponse | null;
  selectedTaskId: string | null;
  proposal: ClientProposal | null;
  proposalLoading: boolean;
  proposalError: string | null;
  onGenerateProposal: () => void;
  designBrief: DesignBrief | null;
  designBriefLoading: boolean;
  designBriefError: string | null;
  onGenerateDesignBrief: () => void;
  designLayout: DesignLayout | null;
  designLayoutLoading: boolean;
  designLayoutError: string | null;
  onGenerateDesignLayout: () => void;
}

export default function TaskResultPanel({
  loading,
  error,
  data,
  selectedTaskId,
  proposal,
  proposalLoading,
  proposalError,
  onGenerateProposal,
  designBrief,
  designBriefLoading,
  designBriefError,
  onGenerateDesignBrief,
  designLayout,
  designLayoutLoading,
  designLayoutError,
  onGenerateDesignLayout
}: TaskResultPanelProps) {
  function handleExportPdf() {
    if (!proposal || !data) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4"
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 48;
    const maxTextWidth = pageWidth - margin * 2;
    let y = margin;

    const addLine = (text: string, opts?: { size?: number; bold?: boolean; gap?: number }) => {
      const size = opts?.size ?? 11;
      const bold = opts?.bold ?? false;
      const gap = opts?.gap ?? 8;
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(text, maxTextWidth) as string[];
      doc.text(lines, margin, y);
      y += lines.length * (size + 2) + gap;
    };

    addLine("Aionex AI Office - Client Proposal", { size: 16, bold: true, gap: 12 });
    addLine(`Task Title: ${data.task.title}`, { bold: true, gap: 4 });
    addLine(`Status: ${data.task.status}`, { gap: 4 });
    addLine(
      `Created: ${formatTimestampHHmmss(data.task.created_at)} | Updated: ${formatTimestampHHmmss(data.task.updated_at)}`,
      { gap: 10 }
    );
    addLine("Project Title", { bold: true, gap: 4 });
    addLine(proposal.title || "N/A", { gap: 10 });

    addLine("Scope", { bold: true, gap: 4 });
    if (proposal.scope.length === 0) {
      addLine("- N/A", { gap: 8 });
    } else {
      for (const item of proposal.scope) {
        addLine(`- ${item}`, { gap: 3 });
      }
      y += 6;
    }

    addLine("Timeline", { bold: true, gap: 4 });
    addLine(proposal.timeline || "N/A", { gap: 8 });
    addLine("Investment", { bold: true, gap: 4 });
    addLine(proposal.investment || "N/A", { gap: 8 });
    addLine("Compliance Note", { bold: true, gap: 4 });
    addLine(proposal.compliance || "N/A", { gap: 8 });
    addLine("Outcome", { bold: true, gap: 4 });
    addLine(proposal.outcome || "N/A", { gap: 8 });

    const safeTaskId = data.task.id.slice(0, 8);
    doc.save(`aionex-client-proposal-${safeTaskId}.pdf`);
  }

  function handleGenerateDesignPdf() {
    if (!designBrief || !data) return;

    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 46;
    const contentW = pageW - margin * 2;
    const bgColor: [number, number, number] = [8, 12, 24];
    const panelColor: [number, number, number] = [17, 24, 40];
    const accentColor: [number, number, number] = [55, 231, 215];
    const textColor: [number, number, number] = [220, 232, 255];
    const mutedColor: [number, number, number] = [150, 167, 205];

    const startPage = (title: string, subtitle?: string) => {
      doc.setFillColor(...bgColor);
      doc.rect(0, 0, pageW, pageH, "F");
      doc.setDrawColor(...accentColor);
      doc.setLineWidth(1.1);
      doc.roundedRect(margin - 8, margin - 10, contentW + 16, pageH - margin * 2 + 20, 10, 10);
      doc.setTextColor(...accentColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("AIONEX AI OFFICE", margin, margin - 16);
      doc.setTextColor(...textColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(24);
      doc.text(title, margin, margin + 20);
      if (subtitle) {
        doc.setTextColor(...mutedColor);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
        const lines = doc.splitTextToSize(subtitle, contentW) as string[];
        doc.text(lines, margin, margin + 44);
      }
    };

    const panel = (x: number, y: number, w: number, h: number) => {
      doc.setFillColor(...panelColor);
      doc.roundedRect(x, y, w, h, 8, 8, "F");
    };

    const drawHeading = (text: string, x: number, y: number) => {
      doc.setTextColor(...accentColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(text.toUpperCase(), x, y);
    };

    const drawBody = (text: string, x: number, y: number, width: number, size = 11) => {
      doc.setTextColor(...textColor);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(text || "N/A", width) as string[];
      doc.text(lines, x, y);
      return lines.length * (size + 2);
    };

    const drawList = (items: string[], x: number, y: number, width: number) => {
      const safeItems = items.length ? items : ["N/A"];
      let offset = 0;
      for (const item of safeItems) {
        const lineHeight = drawBody(`• ${item}`, x, y + offset, width, 10);
        offset += lineHeight + 2;
      }
      return offset;
    };

    // 1) Cover page
    startPage(designBrief.concept_title || "Design Concept Deck", data.task.title);
    panel(margin, 170, contentW, 120);
    drawHeading("Target Emotion", margin + 16, 194);
    drawBody(designBrief.target_emotion, margin + 16, 214, contentW - 32);
    panel(margin, 310, contentW, 190);
    drawHeading("Design Vision", margin + 16, 334);
    drawBody(designBrief.design_vision, margin + 16, 354, contentW - 32);

    // 2) Overview page
    doc.addPage();
    startPage("Project Overview");
    panel(margin, 86, contentW, 90);
    drawBody(
      `Project: ${data.task.title}\nStatus: ${data.task.status}\nUpdated: ${formatTimestampHHmmss(data.task.updated_at)}`,
      margin + 16,
      112,
      contentW - 32
    );
    panel(margin, 190, contentW, 140);
    drawHeading("Visual Style", margin + 16, 214);
    drawBody(designBrief.visual_style, margin + 16, 236, contentW - 32);
    panel(margin, 344, contentW, 130);
    drawHeading("Brand Impression", margin + 16, 368);
    drawBody(designBrief.brand_impression, margin + 16, 390, contentW - 32);
    panel(margin, 488, contentW, 110);
    drawHeading("Audience / Emotional Direction", margin + 16, 512);
    drawBody(designBrief.target_emotion, margin + 16, 534, contentW - 32);

    // 3) Concepts page
    doc.addPage();
    startPage("Sitemap & Page Concepts");
    panel(margin, 86, contentW, 130);
    drawHeading("Homepage Concept", margin + 16, 110);
    drawBody(designBrief.homepage_storyline, margin + 16, 132, contentW - 32);
    panel(margin, 230, contentW, 210);
    drawHeading("Sitemap / Page Concepts", margin + 16, 254);
    drawList(designBrief.page_concepts, margin + 16, 276, contentW - 32);
    panel(margin, 454, contentW, 140);
    drawHeading("Design System Direction", margin + 16, 478);
    drawBody(
      `Palette: ${designBrief.palette_direction}\nTypography: ${designBrief.typography_direction}`,
      margin + 16,
      500,
      contentW - 32
    );

    // 4) UI + motion page
    doc.addPage();
    startPage("Interaction & Premium Direction");
    panel(margin, 86, contentW, 170);
    drawHeading("UI Patterns", margin + 16, 110);
    drawList(designBrief.ui_patterns, margin + 16, 132, contentW - 32);
    panel(margin, 270, contentW, 120);
    drawHeading("Motion Direction", margin + 16, 294);
    drawBody(designBrief.motion_direction, margin + 16, 316, contentW - 32);
    panel(margin, 404, contentW, 150);
    drawHeading("Premium Elements", margin + 16, 428);
    drawList(designBrief.premium_elements, margin + 16, 450, contentW - 32);

    // 5) Final recommendation page
    doc.addPage();
    startPage("Final Recommendation");
    panel(margin, 96, contentW, 200);
    drawHeading("Design Recommendation", margin + 16, 120);
    drawBody(
      proposal?.outcome ||
        "Proceed with the concept direction and prepare high-fidelity screen exploration for stakeholder review.",
      margin + 16,
      142,
      contentW - 32
    );
    panel(margin, 310, contentW, 250);
    drawHeading("Commercial Summary", margin + 16, 334);
    drawBody(
      `Timeline: ${proposal?.timeline || "N/A"}\nInvestment: ${proposal?.investment || "N/A"}\nCompliance: ${proposal?.compliance || "N/A"}`,
      margin + 16,
      356,
      contentW - 32
    );

    doc.save(`aionex-design-concept-${data.task.id.slice(0, 8)}.pdf`);
  }

  return (
    <section className="rounded-xl border border-aionex-border bg-aionex-panel/60 p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-aionex-muted">
        Task Result
      </h2>

      {loading ? (
        <div className="rounded border border-aionex-border/70 bg-[#0D1426] p-4 text-sm text-slate-300">
          Loading task result...
        </div>
      ) : null}

      {!loading && error ? (
        <div className="rounded border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {!loading && !error && !data ? (
        <div className="rounded border border-aionex-border/70 bg-[#0D1426] p-4 text-sm text-slate-400">
          {selectedTaskId
            ? "Task details are not available yet."
            : "Select a task from Recent Task History to inspect full workflow output."}
        </div>
      ) : null}

      {!loading && !error && data ? (
        <div className="space-y-4">
          <article className="rounded border border-aionex-border/70 bg-[#0D1426] p-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-cyan-200">
              Task Metadata
            </h3>
            <div className="mt-2 grid gap-1 text-sm text-slate-200">
              <p>
                <span className="text-slate-400">Title:</span> {data.task.title}
              </p>
              <p>
                <span className="text-slate-400">Details:</span>{" "}
                {data.task.details || "No additional details"}
              </p>
              <p>
                <span className="text-slate-400">Status:</span> {data.task.status}
              </p>
              <p>
                <span className="text-slate-400">Created:</span>{" "}
                {formatTimestampHHmmss(data.task.created_at)}
              </p>
              <p>
                <span className="text-slate-400">Updated:</span>{" "}
                {formatTimestampHHmmss(data.task.updated_at)}
              </p>
            </div>
          </article>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <article className="rounded border border-aionex-border/70 bg-[#0D1426] p-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-cyan-200">
                Manager Analysis
              </h3>
              <div className="mt-2 space-y-1 text-sm text-slate-200">
                <p>
                  <span className="text-slate-400">Summary:</span>{" "}
                  {data.outputs.manager.summary ?? "N/A"}
                </p>
                <p>
                  <span className="text-slate-400">Routing decision:</span>{" "}
                  {data.outputs.manager.routing_decision ?? "N/A"}
                </p>
                <p>
                  <span className="text-slate-400">Priority:</span>{" "}
                  {data.outputs.manager.priority ?? "N/A"}
                </p>
                <ListField
                  label="Assumptions"
                  items={data.outputs.manager.assumptions}
                  emptyLabel="No assumptions"
                />
              </div>
            </article>

            <article className="rounded border border-aionex-border/70 bg-[#0D1426] p-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-cyan-200">
                Lead Qualification
              </h3>
              <div className="mt-2 space-y-1 text-sm text-slate-200">
                <p>
                  <span className="text-slate-400">Lead quality:</span>{" "}
                  {data.outputs.qualifier.lead_quality ?? "N/A"}
                </p>
                <p>
                  <span className="text-slate-400">Fit score:</span>{" "}
                  {data.outputs.qualifier.fit_score ?? "N/A"}
                </p>
                <ListField
                  label="Validated requirements"
                  items={data.outputs.qualifier.validated_requirements}
                  emptyLabel="No validated requirements"
                />
                <ListField
                  label="Risks"
                  items={data.outputs.qualifier.risks}
                  emptyLabel="No risks"
                />
                <p>
                  <span className="text-slate-400">Next action:</span>{" "}
                  {data.outputs.qualifier.next_action ?? "N/A"}
                </p>
              </div>
            </article>

            <article className="rounded border border-aionex-border/70 bg-[#0D1426] p-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-cyan-200">
                Offer Proposal
              </h3>
              <div className="mt-2 space-y-1 text-sm text-slate-200">
                <p>
                  <span className="text-slate-400">Offer name:</span>{" "}
                  {data.outputs.offer_builder.offer_name ?? "N/A"}
                </p>
                <p>
                  <span className="text-slate-400">Price range:</span>{" "}
                  {data.outputs.offer_builder.price_range ?? "N/A"}
                </p>
                <p>
                  <span className="text-slate-400">Delivery timeline:</span>{" "}
                  {data.outputs.offer_builder.delivery_timeline ?? "N/A"}
                </p>
                <ListField
                  label="Deliverables"
                  items={data.outputs.offer_builder.deliverables}
                  emptyLabel="No deliverables"
                />
                <p>
                  <span className="text-slate-400">Rationale:</span>{" "}
                  {data.outputs.offer_builder.rationale ?? "N/A"}
                </p>
                <button
                  type="button"
                  onClick={onGenerateProposal}
                  disabled={proposalLoading}
                  className="mt-3 rounded border border-cyan-300/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {proposalLoading ? "Generating..." : "Generate Client Proposal"}
                </button>
                {proposalError ? (
                  <p className="mt-2 text-xs text-rose-300">{proposalError}</p>
                ) : null}
              </div>
            </article>

            <article className="rounded border border-aionex-border/70 bg-[#0D1426] p-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-cyan-200">
                Reviewer Output
              </h3>
              <div className="mt-2 space-y-1 text-sm text-slate-200">
                <p>
                  <span className="text-slate-400">Approval:</span>{" "}
                  {typeof data.outputs.reviewer.approval === "boolean"
                    ? data.outputs.reviewer.approval
                      ? "Approved"
                      : "Rejected"
                    : "N/A"}
                </p>
                <p>
                  <span className="text-slate-400">Risk level:</span>{" "}
                  {data.outputs.reviewer.risk_level ?? "N/A"}
                </p>
                <ListField
                  label="Notes"
                  items={data.outputs.reviewer.notes}
                  emptyLabel="No notes"
                />
                <p>
                  <span className="text-slate-400">Final recommendation:</span>{" "}
                  {data.outputs.reviewer.final_recommendation ?? "N/A"}
                </p>
              </div>
            </article>
          </div>

          <article className="rounded border border-aionex-border/70 bg-[#0D1426] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-cyan-200">
                Client Proposal
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!proposal) return;
                    void navigator.clipboard.writeText(formatProposalText(proposal));
                  }}
                  disabled={!proposal}
                  className="rounded border border-aionex-border px-2 py-1 text-[11px] text-slate-200 transition hover:border-cyan-300/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Copy to clipboard
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={!proposal}
                  className="rounded border border-aionex-border px-2 py-1 text-[11px] text-slate-200 transition hover:border-cyan-300/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Export PDF
                </button>
              </div>
            </div>

            {!proposal ? (
              <p className="text-sm text-slate-400">
                Generate a client-ready proposal from current workflow outputs.
              </p>
            ) : (
              <div className="space-y-1 text-sm text-slate-200">
                <p>
                  <span className="text-slate-400">Project title:</span> {proposal.title}
                </p>
                <ListField label="Scope" items={proposal.scope} emptyLabel="No scope items" />
                <p>
                  <span className="text-slate-400">Timeline:</span> {proposal.timeline}
                </p>
                <p>
                  <span className="text-slate-400">Investment:</span> {proposal.investment}
                </p>
                <p>
                  <span className="text-slate-400">Compliance note:</span>{" "}
                  {proposal.compliance}
                </p>
                <p>
                  <span className="text-slate-400">Outcome:</span> {proposal.outcome}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={onGenerateDesignBrief}
              disabled={designBriefLoading}
              className="mt-3 rounded border border-cyan-300/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {designBriefLoading
                ? "Generating..."
                : "Generate Design Concept"}
            </button>
            {designBriefError ? (
              <p className="mt-2 text-xs text-rose-300">{designBriefError}</p>
            ) : null}
          </article>

          <article className="rounded border border-aionex-border/70 bg-[#0D1426] p-3">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-cyan-200">
              Design Concept
            </h3>
            {!designBrief ? (
              <p className="text-sm text-slate-400">
                Generate a premium design concept brief from workflow outputs.
              </p>
            ) : (
              <div className="space-y-1 text-sm text-slate-200">
                <p>
                  <span className="text-slate-400">Concept Title:</span>{" "}
                  {designBrief.concept_title}
                </p>
                <p>
                  <span className="text-slate-400">Design Vision:</span>{" "}
                  {designBrief.design_vision}
                </p>
                <p>
                  <span className="text-slate-400">Target Emotion:</span>{" "}
                  {designBrief.target_emotion}
                </p>
                <p>
                  <span className="text-slate-400">Visual Style:</span>{" "}
                  {designBrief.visual_style}
                </p>
                <p>
                  <span className="text-slate-400">Brand Impression:</span>{" "}
                  {designBrief.brand_impression}
                </p>
                <p>
                  <span className="text-slate-400">Homepage Storyline:</span>{" "}
                  {designBrief.homepage_storyline}
                </p>
                <ListField
                  label="Page Concepts"
                  items={designBrief.page_concepts}
                  emptyLabel="No page concepts"
                />
                <p>
                  <span className="text-slate-400">Palette Direction:</span>{" "}
                  {designBrief.palette_direction}
                </p>
                <p>
                  <span className="text-slate-400">Typography Direction:</span>{" "}
                  {designBrief.typography_direction}
                </p>
                <ListField
                  label="UI Patterns"
                  items={designBrief.ui_patterns}
                  emptyLabel="No UI patterns"
                />
                <p>
                  <span className="text-slate-400">Motion Direction:</span>{" "}
                  {designBrief.motion_direction}
                </p>
                <ListField
                  label="Premium Elements"
                  items={designBrief.premium_elements}
                  emptyLabel="No premium elements"
                />
              </div>
            )}
            <button
              type="button"
              onClick={handleGenerateDesignPdf}
              disabled={!designBrief}
              className="mt-3 rounded border border-cyan-300/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Generate Design PDF
            </button>
          </article>

          <DesignStudio
            taskId={data.task.id}
            layout={designLayout}
            loading={designLayoutLoading}
            error={designLayoutError}
            onGenerateDesign={onGenerateDesignLayout}
          />
        </div>
      ) : null}
    </section>
  );
}

function formatProposalText(proposal: ClientProposal) {
  return [
    `Project title: ${proposal.title}`,
    "",
    "Scope:",
    ...(proposal.scope.length ? proposal.scope.map((item) => `- ${item}`) : ["- N/A"]),
    "",
    `Timeline: ${proposal.timeline}`,
    `Investment: ${proposal.investment}`,
    `Compliance note: ${proposal.compliance}`,
    `Outcome: ${proposal.outcome}`
  ].join("\n");
}

function ListField({
  label,
  items,
  emptyLabel
}: {
  label: string;
  items?: (string | { label?: string; url?: string })[];
  emptyLabel: string;
}) {
  const renderItem = (item: string | { label?: string; url?: string }) => {
    if (typeof item === "string") return item;
    const lbl = item?.label ?? "";
    const url = item?.url;
    if (url) return <a href={url} className="text-cyan-300 hover:underline">{lbl}</a>;
    return lbl;
  };

  return (
    <div>
      <p className="text-slate-400">{label}:</p>
      {!items || items.length === 0 ? (
        <p className="text-slate-500">{emptyLabel}</p>
      ) : (
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-200">
          {items.map((item, i) => (
            <li key={typeof item === "string" ? item : (item?.label ?? i)} className="text-sm">
              {renderItem(item)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
