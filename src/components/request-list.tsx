import { PRIORITY_LABELS, REASON_LABELS } from "@/lib/labels";
import type { Agent, Priority, QueueRequest } from "@/lib/types";

type Props = { requests: QueueRequest[]; agents: Agent[] };

const PRIORITY_STYLES: Record<Priority, string> = {
  1: "bg-red-50 text-red-700 ring-red-200",
  2: "bg-amber-50 text-amber-800 ring-amber-200",
  3: "bg-slate-100 text-slate-600 ring-slate-200",
};

// One column template shared by the header and rows. Below md, rows stack as cards.
const columns = "md:grid md:grid-cols-[minmax(0,1fr)_6.5rem_4.5rem_3.5rem_13rem] md:items-center md:gap-4";
const badge = "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset";

function Assignment({ request, agents }: { request: QueueRequest; agents: Agent[] }) {
  if (request.assignedAgentId) {
    const agent = agents.find((a) => a.id === request.assignedAgentId);
    return (
      <span className={`${badge} bg-green-50 text-green-700 ring-green-200`}>
        Assigned to {agent?.name ?? "agent"} ({request.assignedAgentId})
      </span>
    );
  }
  if (request.unassignedReason) {
    return (
      <div>
        <span className={`${badge} bg-red-50 text-red-700 ring-red-200`}>Unassigned</span>
        <p className="mt-1 text-xs text-red-700">{REASON_LABELS[request.unassignedReason]}</p>
      </div>
    );
  }
  return <span className={`${badge} bg-slate-50 text-slate-500 ring-slate-200`}>Not run yet</span>;
}

export function RequestList({ requests, agents }: Props) {
  if (requests.length === 0) {
    return <p className="p-8 text-center text-sm text-slate-500">No requests match these filters.</p>;
  }

  return (
    <div>
      <div
        aria-hidden="true"
        className={`hidden border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 ${columns}`}
      >
        <span>Request</span>
        <span>Priority</span>
        <span>Skill</span>
        <span>Effort</span>
        <span>Assignment</span>
      </div>
      <ul className="divide-y divide-slate-100">
        {requests.map((request) => (
          <li key={request.id} className={`space-y-2 px-4 py-3 hover:bg-slate-50 md:space-y-0 ${columns}`}>
            <div className="min-w-0">
              <p className="break-words font-medium">{request.title}</p>
              <p className="font-mono text-xs text-slate-500">{request.id}</p>
            </div>
            <div>
              <span className={`${badge} ${PRIORITY_STYLES[request.priority]}`}>
                {PRIORITY_LABELS[request.priority]}
              </span>
            </div>
            <p className="text-sm text-slate-600">
              <span className="md:hidden">Skill: </span>
              {request.skill}
            </p>
            <p className="text-sm text-slate-600">
              <span className="md:hidden">Effort: </span>
              {request.effortPoints}
            </p>
            <Assignment request={request} agents={agents} />
          </li>
        ))}
      </ul>
    </div>
  );
}