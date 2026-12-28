import { PRIORITY_LABELS, REASON_LABELS } from "@/lib/labels";
import type { Agent, Priority, QueueRequest } from "@/lib/types";

type Props = { requests: QueueRequest[]; agents: Agent[] };

const PRIORITY_STYLES: Record<Priority, string> = {
  1: "bg-red-100 text-red-800",
  2: "bg-amber-100 text-amber-800",
  3: "bg-slate-100 text-slate-700",
};

function assignmentText(request: QueueRequest, agents: Agent[]): string {
  if (request.assignedAgentId) {
    const agent = agents.find((a) => a.id === request.assignedAgentId);
    return `Assigned to ${agent?.name ?? "agent"} (${request.assignedAgentId})`;
  }
  if (request.unassignedReason) {
    return `Unassigned: ${REASON_LABELS[request.unassignedReason]}`;
  }
  return "Unassigned: assignment not run yet";
}

export function RequestList({ requests, agents }: Props) {
  if (requests.length === 0) {
    return <p className="text-slate-600">No requests match these filters.</p>;
  }

  return (
    <ul className="space-y-2">
      {requests.map((request) => (
        <li key={request.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm text-slate-500">{request.id}</span>
            <span className={`rounded px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[request.priority]}`}>
              {PRIORITY_LABELS[request.priority]}
            </span>
          </div>
          <h3 className="mt-1 break-words font-medium">{request.title}</h3>
          <p className="mt-1 text-sm text-slate-600">
            Skill: {request.skill} · Effort: {request.effortPoints}
          </p>
          <p className={`mt-1 text-sm ${request.assignedAgentId ? "text-green-700" : "text-red-700"}`}>
            {assignmentText(request, agents)}
          </p>
        </li>
      ))}
    </ul>
  );
}