"use client";

import { useEffect, useState } from "react";
import { addRequest, fetchAgents, fetchRequests, runAssignments } from "@/lib/api-client";
import { PRIORITY_LABELS, REASON_LABELS } from "@/lib/labels";
import type { Agent, QueueRequest, RunSummary } from "@/lib/types";
import type { CreateRequestInput } from "@/lib/validation";
import { RequestForm } from "./request-form";
import { RequestList } from "./request-list";

type Feedback = { kind: "success" | "error"; text: string };
type AssignmentFilter = "all" | "assigned" | "unassigned";

const select = "rounded border border-slate-300 bg-white px-3 py-2";

const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : "Something went wrong";

export function Queue() {
  const [requests, setRequests] = useState<QueueRequest[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [priority, setPriority] = useState("all");
  const [assignment, setAssignment] = useState<AssignmentFilter>("all");

  useEffect(() => {
    Promise.all([fetchRequests(), fetchAgents()])
      .then(([loadedRequests, loadedAgents]) => {
        setRequests(loadedRequests);
        setAgents(loadedAgents);
      })
      .catch((error: unknown) => setFeedback({ kind: "error", text: errorText(error) }))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(input: CreateRequestInput): Promise<boolean> {
    setFeedback(null);
    setSummary(null);
    try {
      const created = await addRequest(input);
      setRequests(await fetchRequests());
      setFeedback({ kind: "success", text: `Added ${created.id}` });
      return true;
    } catch (error) {
      setFeedback({ kind: "error", text: errorText(error) });
      return false;
    }
  }

  async function handleRun(): Promise<void> {
    setFeedback(null);
    setSummary(null);
    setRunning(true);
    try {
      setSummary(await runAssignments());
      setRequests(await fetchRequests());
    } catch (error) {
      setFeedback({ kind: "error", text: errorText(error) });
    } finally {
      setRunning(false);
    }
  }

  const visible = requests.filter(
    (request) =>
      (priority === "all" || request.priority === Number(priority)) &&
      (assignment === "all" || (request.assignedAgentId !== null) === (assignment === "assigned")),
  );

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Ops Queue</h1>
        <button
          onClick={handleRun}
          disabled={loading || running}
          className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50"
        >
          {running ? "Running..." : "Run assignment"}
        </button>
      </header>

      {feedback && (
        <p
          role="status"
          className={`rounded p-3 ${
            feedback.kind === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {summary && (
        <section role="status" className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm">
          <p className="font-medium">
            Newly assigned: {summary.assignedCount}. Still unassigned: {summary.unassigned.length}.
          </p>
          <ul className="mt-2">
            {summary.unassigned.map((item) => (
              <li key={item.id}>
                {item.id}: {REASON_LABELS[item.reason]}
              </li>
            ))}
          </ul>
        </section>
      )}

      <RequestForm onCreate={handleCreate} />

      <div className="flex flex-wrap gap-3">
        <label className="text-sm">
          Priority{" "}
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className={select}>
            <option value="all">All</option>
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Assignment{" "}
          <select
            value={assignment}
            onChange={(e) => setAssignment(e.target.value as AssignmentFilter)}
            className={select}
          >
            <option value="all">All</option>
            <option value="assigned">Assigned</option>
            <option value="unassigned">Unassigned</option>
          </select>
        </label>
      </div>

      {loading ? <p>Loading queue...</p> : <RequestList requests={visible} agents={agents} />}
    </main>
  );
}