"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useMemo, useRef, useState } from "react";

import AgentSidebar from "@/components/AgentSidebar";
import EventLog from "@/components/EventLog";
import TaskComposer from "@/components/TaskComposer";
import TaskHistory from "@/components/TaskHistory";
import TaskResultPanel from "@/components/TaskResultPanel";
import {
  createDemoTask,
  createTask,
  fetchAgents,
  fetchTaskDetail,
  fetchTaskHistory,
  generateClientProposal,
  generateDesignBrief,
  generateDesignLayout,
  getEventWsUrl
} from "@/lib/api";
import {
  AgentState,
  ClientProposal,
  DesignBrief,
  DesignLayout,
  EventMessage,
  TaskDetailResponse,
  TaskHistoryItem
} from "@/types/domain";

const OfficeScene = dynamic(() => import("@/components/OfficeScene"), { ssr: false });

function OfficeSceneWithFallback({
  agentStates
}: {
  agentStates: AgentState[];
}) {
  const [hasError, setHasError] = useState(false);
  if (hasError) {
    return (
      <div className="flex h-[420px] w-[800px] flex-wrap content-start gap-2 overflow-auto rounded-xl border border-aionex-border bg-[#0A1020] p-4">
        <p className="mb-2 w-full text-sm text-cyan-200">Office canvas unavailable</p>
        {agentStates.map((a) => (
          <div
            key={a.name}
            className="rounded border border-aionex-border/60 bg-[#0D1426] px-2 py-1 text-xs"
          >
            <span className="font-medium text-slate-200">{a.name}</span>
            <span className="ml-1 text-slate-400">• {a.status}</span>
            <span className="ml-1 text-slate-500">{a.current_zone}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <OfficeSceneErrorBoundary agentStates={agentStates} onError={() => setHasError(true)}>
      <OfficeScene agentStates={agentStates} />
    </OfficeSceneErrorBoundary>
  );
}

class OfficeSceneErrorBoundary extends React.Component<
  { children: React.ReactNode; agentStates: AgentState[]; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: {
    children: React.ReactNode;
    agentStates: AgentState[];
    onError: () => void;
  }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[420px] w-[800px] flex-wrap content-start gap-2 overflow-auto rounded-xl border border-aionex-border bg-[#0A1020] p-4">
          <p className="mb-2 w-full text-sm text-cyan-200">Office canvas unavailable</p>
          {this.props.agentStates.map((a) => (
            <div
              key={a.name}
              className="rounded border border-aionex-border/60 bg-[#0D1426] px-2 py-1 text-xs"
            >
              <span className="font-medium text-slate-200">{a.name}</span>
              <span className="ml-1 text-slate-400">• {a.status}</span>
              <span className="ml-1 text-slate-500">{a.current_zone}</span>
            </div>
          ))}
        </div>
      );
    }
    return this.props.children;
  }
}
const INITIAL_TIMESTAMP = "1970-01-01T00:00:00.000Z";

const DEFAULT_AGENTS: AgentState[] = [
  {
    name: "manager",
    status: "idle",
    current_zone: "desk_manager",
    updated_at: INITIAL_TIMESTAMP
  },
  {
    name: "lead_qualifier",
    status: "idle",
    current_zone: "desk_qualifier",
    updated_at: INITIAL_TIMESTAMP
  },
  {
    name: "offer_builder",
    status: "idle",
    current_zone: "desk_builder",
    updated_at: INITIAL_TIMESTAMP
  },
  {
    name: "reviewer",
    status: "idle",
    current_zone: "desk_reviewer",
    updated_at: INITIAL_TIMESTAMP
  },
  {
    name: "design_director",
    status: "idle",
    current_zone: "desk_design_director",
    updated_at: INITIAL_TIMESTAMP
  }
];

export default function HomePage() {
  const [agents, setAgents] = useState<AgentState[]>(DEFAULT_AGENTS);
  const [events, setEvents] = useState<EventMessage[]>([]);
  const [history, setHistory] = useState<TaskHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [taskResultLoading, setTaskResultLoading] = useState(false);
  const [taskResultError, setTaskResultError] = useState<string | null>(null);
  const [taskResultData, setTaskResultData] = useState<TaskDetailResponse | null>(null);
  const [proposalByTaskId, setProposalByTaskId] = useState<Record<string, ClientProposal>>({});
  const [proposalLoading, setProposalLoading] = useState(false);
  const [proposalError, setProposalError] = useState<string | null>(null);
  const [designBriefByTaskId, setDesignBriefByTaskId] = useState<Record<string, DesignBrief>>(
    {}
  );
  const [designBriefLoading, setDesignBriefLoading] = useState(false);
  const [designBriefError, setDesignBriefError] = useState<string | null>(null);
  const [designLayoutByTaskId, setDesignLayoutByTaskId] = useState<Record<string, DesignLayout>>(
    {}
  );
  const [designLayoutLoading, setDesignLayoutLoading] = useState(false);
  const [designLayoutError, setDesignLayoutError] = useState<string | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const openTaskResultRef = useRef<(taskId: string) => void>(() => {});

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [agentData, historyData] = await Promise.all([fetchAgents(), fetchTaskHistory()]);
        if (!mounted) return;
        if (agentData.length > 0) setAgents(agentData);
        setHistory(historyData);
      } catch {
        if (mounted) setError("Unable to connect to backend API.");
      }
    }
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let isUnmounted = false;
    let pingTimer: ReturnType<typeof setInterval> | null = null;
    let socket: WebSocket | null = null;

    const connect = () => {
      if (isUnmounted) return;

      const wsUrl = getEventWsUrl();
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        reconnectAttemptsRef.current = 0;
        setError(null);
        console.info("[Aionex WS] connected", wsUrl);
        pingTimer = setInterval(() => {
          if (socket?.readyState === WebSocket.OPEN) socket.send("ping");
        }, 15000);
      };

      socket.onmessage = async (message) => {
        try {
          const parsed = JSON.parse(message.data) as EventMessage;
          setEvents((prev) => [parsed, ...prev].slice(0, 120));
          setAgents((prev) => applyAgentEvent(prev, parsed));

          if (parsed.type === "task_completed" || parsed.type === "task_failed") {
            const historyData = await fetchTaskHistory();
            setHistory(historyData);
            if (parsed.type === "task_completed" && parsed.task_id) {
              openTaskResult(parsed.task_id);
            }
          }
        } catch (parseError) {
          console.error("[Aionex WS] message parse failed", parseError);
        }
      };

      socket.onerror = (event) => {
        console.error("[Aionex WS] connection error", event);
        setError("Realtime connection interrupted.");
      };

      socket.onclose = (event) => {
        if (pingTimer) {
          clearInterval(pingTimer);
          pingTimer = null;
        }
        if (isUnmounted) return;

        console.warn("[Aionex WS] disconnected", event.code, event.reason);
        setError("Realtime connection interrupted.");
        reconnectAttemptsRef.current += 1;
        const delayMs = Math.min(1000 * 2 ** (reconnectAttemptsRef.current - 1), 10000);
        reconnectTimeoutRef.current = setTimeout(connect, delayMs);
      };
    };

    connect();

    return () => {
      isUnmounted = true;
      if (pingTimer) clearInterval(pingTimer);
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (socket && socket.readyState <= WebSocket.OPEN) {
        socket.close();
      }
    };
  }, []);

  async function submitTask(title: string, details: string) {
    setError(null);
    try {
      await createTask({ title, details });
      const historyData = await fetchTaskHistory();
      setHistory(historyData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    }
  }

  async function submitDemoTask() {
    setError(null);
    try {
      await createDemoTask();
      const historyData = await fetchTaskHistory();
      setHistory(historyData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run demo");
    }
  }

  async function openTaskResult(taskId: string) {
    setSelectedTaskId(taskId);
    setTaskResultLoading(true);
    setTaskResultError(null);
    setTaskResultData(null);
    setProposalError(null);
    setDesignBriefError(null);
    setDesignLayoutError(null);
    try {
      const detail = await fetchTaskDetail(taskId);
      setTaskResultData(detail);
      const layoutFromOutputs = detail.outputs.design_layout_builder;
      if (layoutFromOutputs && typeof layoutFromOutputs === "object") {
        setDesignLayoutByTaskId((prev) => ({
          ...prev,
          [taskId]: layoutFromOutputs as DesignLayout
        }));
      }
    } catch {
      setTaskResultError("Failed to load task result.");
    } finally {
      setTaskResultLoading(false);
    }
  }

  async function handleGenerateProposal() {
    if (!selectedTaskId) return;
    setProposalLoading(true);
    setProposalError(null);
    try {
      const response = await generateClientProposal(selectedTaskId);
      setProposalByTaskId((prev) => ({
        ...prev,
        [selectedTaskId]: response.proposal
      }));
    } catch {
      setProposalError("Failed to generate client proposal.");
    } finally {
      setProposalLoading(false);
    }
  }

  async function handleGenerateDesignBrief() {
    if (!selectedTaskId) return;
    setDesignBriefLoading(true);
    setDesignBriefError(null);
    try {
      const response = await generateDesignBrief(selectedTaskId);
      setDesignBriefByTaskId((prev) => ({
        ...prev,
        [selectedTaskId]: response.design_brief
      }));
    } catch {
      setDesignBriefError("Failed to generate design concept.");
    } finally {
      setDesignBriefLoading(false);
    }
  }

  async function handleGenerateDesignLayout() {
    if (!selectedTaskId) return;
    setDesignLayoutLoading(true);
    setDesignLayoutError(null);
    try {
      const response = await generateDesignLayout({ taskId: selectedTaskId });
      setDesignLayoutByTaskId((prev) => ({
        ...prev,
        [selectedTaskId]: response.design_layout
      }));
    } catch {
      setDesignLayoutError("Failed to generate design layout.");
    } finally {
      setDesignLayoutLoading(false);
    }
  }

  const sortedAgents = useMemo(
    () =>
      [...agents].sort(
        (a, b) =>
          ["manager", "lead_qualifier", "offer_builder", "reviewer", "design_director"].indexOf(
            a.name
          ) -
          ["manager", "lead_qualifier", "offer_builder", "reviewer", "design_director"].indexOf(
            b.name
          )
      ),
    [agents]
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1380px] flex-col gap-4 px-6 py-5">
      <header className="flex items-center justify-between rounded-xl border border-aionex-border bg-aionex-panel/80 px-4 py-3 shadow-neon">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-aionex-muted">Aionex Workflow OS</p>
          <h1 className="text-xl font-semibold text-aionex-text">Aionex AI Office</h1>
        </div>
        <p className="text-xs text-slate-400">Backend-driven multi-agent orchestration</p>
      </header>

      {error ? (
        <div className="rounded-lg border border-rose-400/30 bg-rose-600/10 px-3 py-2 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <section className="grid grid-cols-[1fr_300px] gap-4">
        <div className="rounded-xl border border-aionex-border bg-aionex-panel/40 p-4">
          <OfficeSceneWithFallback agentStates={sortedAgents} />
        </div>
        <AgentSidebar agents={sortedAgents} />
      </section>

      <TaskComposer onSubmit={submitTask} onDemo={submitDemoTask} />

      <section className="grid grid-cols-2 gap-4 pb-4">
        <EventLog events={events} />
        <TaskHistory tasks={history} onSelectTask={openTaskResult} />
      </section>

      <TaskResultPanel
        loading={taskResultLoading}
        error={taskResultError}
        data={taskResultData}
        selectedTaskId={selectedTaskId}
        proposal={selectedTaskId ? proposalByTaskId[selectedTaskId] ?? null : null}
        proposalLoading={proposalLoading}
        proposalError={proposalError}
        onGenerateProposal={handleGenerateProposal}
        designBrief={selectedTaskId ? designBriefByTaskId[selectedTaskId] ?? null : null}
        designBriefLoading={designBriefLoading}
        designBriefError={designBriefError}
        onGenerateDesignBrief={handleGenerateDesignBrief}
        designLayout={selectedTaskId ? designLayoutByTaskId[selectedTaskId] ?? null : null}
        designLayoutLoading={designLayoutLoading}
        designLayoutError={designLayoutError}
        onGenerateDesignLayout={handleGenerateDesignLayout}
      />
    </main>
  );
}

function applyAgentEvent(current: AgentState[], event: EventMessage) {
  if (event.type !== "agent_moving" && event.type !== "agent_status_changed") return current;

  const payload = event.payload as Record<string, unknown>;
  const agent = payload.agent as AgentState["name"] | undefined;
  if (!agent) return current;

  return current.map((state): AgentState => {
    if (state.name !== agent) return state;

    if (event.type === "agent_moving") {
      const nextZone =
        (payload.to_zone as AgentState["current_zone"] | undefined) ?? state.current_zone;
      return {
        ...state,
        status: "moving",
        current_zone: nextZone,
        updated_at: event.timestamp
      };
    }

    const nextStatus =
      (payload.status as AgentState["status"] | undefined) ?? state.status;
    const nextZone =
      (payload.current_zone as AgentState["current_zone"] | undefined) ?? state.current_zone;
    const nextUpdatedAt = (payload.updated_at as string | undefined) ?? event.timestamp;

    return {
      ...state,
      status: nextStatus,
      current_zone: nextZone,
      updated_at: nextUpdatedAt
    };
  });
}
