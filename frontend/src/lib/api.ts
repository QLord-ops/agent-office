import {
  AgentState,
  ClientProposalResponse,
  DesignBriefResponse,
  DesignLayoutResponse,
  TaskDetailResponse,
  TaskHistoryItem
} from "@/types/domain";

const DEFAULT_API_URL = "http://127.0.0.1:8000";
const DEFAULT_WS_URL = "ws://127.0.0.1:8000/ws/events";

const API_BASE = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL);

interface CreateTaskInput {
  title: string;
  details: string;
}

export async function createTask(input: CreateTaskInput) {
  const payload = {
    title: input.title ?? "",
    details: input.details ?? ""
  };
  console.log("TASK PAYLOAD:", payload);

  const response = await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail =
      response.status === 422 && body?.detail
        ? Array.isArray(body.detail)
          ? body.detail.map((e: { msg?: string; loc?: unknown[] }) => e.msg ?? JSON.stringify(e)).join("; ")
          : String(body.detail)
        : `Failed to create task (${response.status})`;
    throw new Error(detail);
  }
  return response.json();
}

export async function createDemoTask() {
  const response = await fetch(`${API_BASE}/tasks/demo`, { method: "POST" });
  if (!response.ok) {
    throw new Error("Failed to create demo task");
  }
  return response.json();
}

export async function fetchAgents(): Promise<AgentState[]> {
  const response = await fetch(`${API_BASE}/agents`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to fetch agents");
  }
  const payload = await response.json();
  return payload.agents as AgentState[];
}

export async function fetchTaskHistory(): Promise<TaskHistoryItem[]> {
  const response = await fetch(`${API_BASE}/tasks/history`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to fetch task history");
  }
  const payload = await response.json();
  return payload.tasks as TaskHistoryItem[];
}

export async function fetchTaskDetail(taskId: string): Promise<TaskDetailResponse> {
  const response = await fetch(`${API_BASE}/tasks/${taskId}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to fetch task detail");
  }
  return (await response.json()) as TaskDetailResponse;
}

export async function generateClientProposal(
  taskId: string
): Promise<ClientProposalResponse> {
  const response = await fetch(`${API_BASE}/tasks/${taskId}/proposal`, {
    method: "POST"
  });
  if (!response.ok) {
    throw new Error("Failed to generate client proposal");
  }
  return (await response.json()) as ClientProposalResponse;
}

export async function generateDesignBrief(
  taskId: string
): Promise<DesignBriefResponse> {
  const response = await fetch(`${API_BASE}/tasks/${taskId}/product-spec`, {
    method: "POST"
  });
  if (!response.ok) {
    throw new Error("Failed to generate design brief");
  }
  return (await response.json()) as DesignBriefResponse;
}

export async function generateDesignLayout(input: {
  taskId: string;
}): Promise<DesignLayoutResponse> {
  const response = await fetch(`${API_BASE}/tasks/${input.taskId}/design`, {
    method: "POST"
  });
  if (!response.ok) {
    throw new Error("Failed to generate design layout");
  }
  return (await response.json()) as DesignLayoutResponse;
}

export function getEventWsUrl() {
  const configured = process.env.NEXT_PUBLIC_WS_URL?.trim();
  if (configured) {
    return configured;
  }
  return DEFAULT_WS_URL;
}

function normalizeBaseUrl(url: string): string {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}
