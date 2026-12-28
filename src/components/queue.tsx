"use client";

import { useEffect, useState } from "react";
import { addRequest, fetchAgents, fetchRequests, runAssignments } from "@/lib/api-client";
import { PRIORITY_LABELS, REASON_LABELS } from "@/lib/labels";
import type { Agent, QueueRequest, RunSummary } from "@/lib/types";
import type { CreateRequestInput } from "@/lib/validation";
import { RequestForm } from "./request-form";
import { RequestList } from "./request-list";

type Feedback = { kind: "success" | "warning" | "error"; text: string };
type AssignmentFilter = "all" | "assigned" | "unassigned";

const select = "ml-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5";
const feedbackStyles: Record<Feedback["kind"], string> = {
  success: "bg-green-100 text-green-800",
  warning: "bg-amber-100 text-amber-800",
  error: "bg-red-100 text-red-800",
};

const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : "Something went wrong";

export function Queue() {
  const [requests, setRequests] = useState<QueueRequest[] | null>();
  const [agents, setAgents] = useState<Agent[]>([]);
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
      .catch(() => setRequests(null));
  }, []);

  async function handleCreate(input: CreateRequestInput): Promise<boolean> {
    setFeedback(null);
    setSummary(null);
    let created: QueueRequest;
    try {
      created = await addRequest(input);
    } catch (error) {
      setFeedback({ kind: "error", text: errorText(error) });
      return false;
    }

    try {
      setRequests(await fetchRequests());
      setFeedback({ kind: "success", text: `Added ${created.id}` });
    } catch {
      setFeedback({
        kind: "warning",
        text: `Added ${created.id}, but the request list could not refresh. Reload the page to see it.`,
      });
    }
    return true;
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

  const allRequests = requests ?? [];
  const visible = allRequests.filter(
    (request) =>
      (priority === "all" || request.priority === Number(priority)) &&
      (assignment === "all" || (request.assignedAgentId !== null) === (assignment === "assigned")),
  );

  const assignedCount = allRequests.filter((request) => request.assignedAgentId !== null).length;
  const stats = [
    { label: "Total", value: allRequests.length, color: "text-slate-900" },
    { label: "Assigned", value: assignedCount, color: "text-green-700" },
    { label: "Unassigned", value: allRequests.length - assignedCount, color: "text-red-700" },
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Ops Queue</h1>
          <p className="text-sm text-slate-500">Triage requests and assign them by skill and capacity</p>
        </div>
        <button
          onClick={handleRun}
          disabled={requests === undefined || running}
          className="rounded-lg bg-blue-700 px-5 py-2.5 font-medium text-white shadow-sm hover:bg-blue-800 disabled:opacity-50"
        >
          {running ? "Running..." : "Run assignment"}
        </button>
      </header>

      <dl className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <dt className="text-xs text-slate-500 sm:text-sm">{stat.label}</dt>
            <dd className={`text-2xl font-bold ${stat.color}`}>{requests ? stat.value : "-"}</dd>
          </div>
        ))}
      </dl>

      {feedback && (
        <p
          role="status"
          className={`rounded-lg p-3 text-sm ${feedbackStyles[feedback.kind]}`}
        >
          {feedback.text}
        </p>
      )}

      {summary && (
        <section role="status" className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm">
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

      <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <RequestForm onCreate={handleCreate} />

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
            <h2 className="mr-auto font-semibold">Requests{requests && ` (${visible.length})`}</h2>
            <label className="text-sm">
              Priority
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={select}>
                <option value="all">All</option>
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Assignment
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
          {requests === undefined && (
            <p className="p-8 text-center text-sm text-slate-500">Loading queue...</p>
          )}
          {requests === null && (
            <p role="alert" className="p-8 text-center text-sm text-red-700">
              Could not load the queue. Reload the page to try again.
            </p>
          )}
          {requests && <RequestList requests={visible} agents={agents} />}
        </section>
      </div>
    </main>
  );
}
