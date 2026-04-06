"use client";

import { FormEvent, useState } from "react";

interface TaskComposerProps {
  onSubmit: (title: string, details: string) => Promise<void>;
  onDemo: () => Promise<void>;
}

export default function TaskComposer({ onSubmit, onDemo }: TaskComposerProps) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      await onSubmit(title.trim(), details.trim());
      setTitle("");
      setDetails("");
    } finally {
      setBusy(false);
    }
  }

  async function handleDemo() {
    setBusy(true);
    try {
      await onDemo();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-aionex-border bg-aionex-panel/70 p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-aionex-muted">
        Submit Workflow Request
      </h2>
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <label className="min-w-[280px] flex-1">
          <span className="mb-1 block text-xs text-slate-300">Task Title</span>
          <input
            className="w-full rounded-md border border-aionex-border bg-[#0B1020] px-3 py-2 text-sm text-aionex-text outline-none ring-cyan-300 transition focus:ring"
            placeholder="e.g. New fintech lead from website form"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            title="Min 3 characters"
          />
        </label>

        <label className="min-w-[340px] flex-[2]">
          <span className="mb-1 block text-xs text-slate-300">Details</span>
          <input
            className="w-full rounded-md border border-aionex-border bg-[#0B1020] px-3 py-2 text-sm text-aionex-text outline-none ring-cyan-300 transition focus:ring"
            placeholder="Optional context for qualification and offer generation."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-700/40 disabled:text-slate-300"
        >
          Submit Task
        </button>
        <button
          type="button"
          onClick={handleDemo}
          disabled={busy}
          className="rounded-md border border-violet-300/40 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Run Demo Simulation
        </button>
      </form>
    </section>
  );
}
