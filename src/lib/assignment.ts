import type { Agent, QueueRequest, UnassignedReason } from "./types";

export type Decision =
  | { requestId: string; assignedAgentId: string; unassignedReason: null }
  | { requestId: string; assignedAgentId: null; unassignedReason: UnassignedReason };

const compareText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function compareRequests(a: QueueRequest, b: QueueRequest) {
  return (
    a.priority - b.priority ||
    Date.parse(a.createdAt) - Date.parse(b.createdAt) ||
    compareText(a.id, b.id)
  );
}

export function planAssignments(agents: Agent[], requests: QueueRequest[]): Decision[] {
  const remaining = new Map(agents.map((a) => [a.id, a.capacityPoints]));

  for (const r of requests) {
    if (r.assignedAgentId === null) continue;
    remaining.set(r.assignedAgentId, (remaining.get(r.assignedAgentId) ?? 0) - r.effortPoints);
  }

  const pending = requests.filter((r) => r.assignedAgentId === null).sort(compareRequests);

  return pending.map((request): Decision => {
    const skilled = agents.filter((a) => a.skills.includes(request.skill));
    if (skilled.length === 0) {
      return { requestId: request.id, assignedAgentId: null, unassignedReason: "no_matching_skill" };
    }

    // Most capacity left first (same as most left after assignment), then lowest ID.
    const [best] = skilled
      .filter((a) => remaining.get(a.id)! >= request.effortPoints)
      .sort((a, b) => remaining.get(b.id)! - remaining.get(a.id)! || compareText(a.id, b.id));

    if (!best) {
      return { requestId: request.id, assignedAgentId: null, unassignedReason: "no_capacity" };
    }

    remaining.set(best.id, remaining.get(best.id)! - request.effortPoints);
    return { requestId: request.id, assignedAgentId: best.id, unassignedReason: null };
  });
}