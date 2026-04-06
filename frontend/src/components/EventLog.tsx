"use client";

import { EventMessage } from "@/types/domain";
import { formatTimestampHHmmss } from "@/lib/time";

export default function EventLog({ events }: { events: EventMessage[] }) {
  return (
    <section className="rounded-xl border border-aionex-border bg-aionex-panel/60 p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-aionex-muted">
        Live Event Log
      </h2>
      <div className="max-h-[210px] space-y-2 overflow-y-auto pr-1">
        {events.length === 0 ? (
          <p className="text-sm text-slate-400">No events yet.</p>
        ) : (
          events.map((event) => (
            <div key={`${event.timestamp}-${event.type}-${event.task_id}`} className="rounded border border-aionex-border/70 bg-[#0A1120] p-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium text-cyan-200">{event.type}</span>
                <span className="text-slate-400">{formatTimestampHHmmss(event.timestamp)}</span>
              </div>
              <p className="mt-1 text-slate-300">{formatEventText(event)}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function formatEventText(event: EventMessage) {
  const payload = event.payload as Record<string, unknown>;
  if (event.type === "task_log" && typeof payload.message === "string") return payload.message;
  if (event.type === "agent_moving") {
    return `${payload.agent as string} moving to ${payload.to_zone as string}`;
  }
  if (event.type === "agent_status_changed") {
    return `${payload.agent as string} -> ${payload.status as string}`;
  }
  if (event.type === "task_completed") return "Workflow completed.";
  if (event.type === "task_failed") return `Workflow failed: ${payload.reason as string}`;
  return JSON.stringify(payload);
}
