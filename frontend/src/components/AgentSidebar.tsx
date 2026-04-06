"use client";

import { AgentState } from "@/types/domain";
import { formatTimestampHHmmss } from "@/lib/time";

const LABELS: Record<string, string> = {
  manager: "Manager",
  lead_qualifier: "Lead Qualifier",
  offer_builder: "Offer Builder",
  reviewer: "Reviewer",
  design_director: "Design Director"
};

const STATUS_BADGE: Record<string, string> = {
  idle: "bg-slate-700/70 text-slate-200",
  moving: "bg-cyan-500/20 text-cyan-200",
  meeting: "bg-blue-500/20 text-blue-200",
  working: "bg-emerald-500/20 text-emerald-200",
  reviewing: "bg-violet-500/20 text-violet-200",
  completed: "bg-green-500/20 text-green-200",
  failed: "bg-rose-500/20 text-rose-200"
};

export default function AgentSidebar({ agents }: { agents: AgentState[] }) {
  return (
    <aside className="w-[300px] rounded-xl border border-aionex-border bg-aionex-panel/70 p-4 shadow-neon backdrop-blur">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-aionex-muted">
        Agent Runtime
      </h2>
      <div className="space-y-3">
        {agents.map((agent) => (
          <div
            key={agent.name}
            className="rounded-lg border border-aionex-border bg-[#0B1222] p-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-aionex-text">{LABELS[agent.name]}</p>
              <span
                className={`rounded-full px-2 py-1 text-[11px] font-medium ${STATUS_BADGE[agent.status] ?? "bg-slate-700/70 text-slate-100"}`}
              >
                {agent.status}
              </span>
            </div>
            <p className="mt-2 text-xs text-aionex-muted">Zone: {agent.current_zone}</p>
            <p className="mt-1 text-[11px] text-slate-400">
              Updated: {formatTimestampHHmmss(agent.updated_at)}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}
