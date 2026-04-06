"use client";

import { TaskHistoryItem } from "@/types/domain";
import { formatTimestampHHmmss } from "@/lib/time";

interface TaskHistoryProps {
  tasks: TaskHistoryItem[];
  onSelectTask: (taskId: string) => void;
}

export default function TaskHistory({ tasks, onSelectTask }: TaskHistoryProps) {
  async function copyTaskId(taskId: string) {
    try {
      await navigator.clipboard.writeText(taskId);
    } catch (error) {
      console.error("Failed to copy task id", error);
    }
  }

  return (
    <section className="rounded-xl border border-aionex-border bg-aionex-panel/60 p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-aionex-muted">
        Recent Task History
      </h2>
      <div className="max-h-[210px] space-y-2 overflow-y-auto pr-1">
        {tasks.length === 0 ? (
          <p className="text-sm text-slate-400">No task history yet.</p>
        ) : (
          tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => onSelectTask(task.id)}
              className="w-full rounded border border-aionex-border/70 bg-[#0A1120] p-2 text-left transition hover:border-cyan-300/40 hover:bg-[#0D1628]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-aionex-text">{task.title}</p>
                <span className="text-[11px] uppercase tracking-wide text-slate-300">
                  {task.status}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[11px] text-slate-500">ID: {shortTaskId(task.id)}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void copyTaskId(task.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      event.stopPropagation();
                      void copyTaskId(task.id);
                    }
                  }}
                  className="rounded border border-aionex-border px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-cyan-300/40 hover:text-cyan-200"
                >
                  Copy
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-slate-400">
                {task.details || "No additional details"}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Created {formatTimestampHHmmss(task.created_at)} | Updated{" "}
                {formatTimestampHHmmss(task.updated_at)}
              </p>
            </button>
          ))
        )}
      </div>
    </section>
  );
}

function shortTaskId(taskId: string) {
  return taskId.length <= 8 ? taskId : `${taskId.slice(0, 8)}...`;
}
