import type { Agent, QueueRequest, RunSummary } from "./types";
import type { CreateRequestInput } from "./validation";

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { cache: "no-store", ...init });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Request failed with status ${res.status}`);
  }
  return (await res.json()) as T;
}

export const fetchAgents = (): Promise<Agent[]> => call<Agent[]>("/api/agents");

export const fetchRequests = (): Promise<QueueRequest[]> => call<QueueRequest[]>("/api/requests");

export const addRequest = (input: CreateRequestInput): Promise<QueueRequest> =>
  call<QueueRequest>("/api/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

export const runAssignments = (): Promise<RunSummary> =>
  call<RunSummary>("/api/assignments/run", { method: "POST" });