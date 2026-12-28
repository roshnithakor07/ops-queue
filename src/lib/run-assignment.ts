import type Database from "better-sqlite3";
import { planAssignments } from "./assignment";
import { listAgents, listRequests } from "./queries";
import type { Decision, RunSummary } from "./types";

export function runAssignment(db: Database.Database): RunSummary {
  const update = db.prepare<[Decision]>(
    `UPDATE requests
     SET assigned_agent_id = @assignedAgentId, unassigned_reason = @unassignedReason
     WHERE id = @requestId AND assigned_agent_id IS NULL`,
  );

  const run = db.transaction((): RunSummary => {
    const decisions: Decision[] = planAssignments(listAgents(db), listRequests(db));
    const summary: RunSummary = { assignedCount: 0, unassigned: [] };

    for (const decision of decisions) {
      update.run(decision);

      if (decision.assignedAgentId === null) {
        summary.unassigned.push({ id: decision.requestId, reason: decision.unassignedReason });
      } else {
        summary.assignedCount += 1;
      }
    }

    return summary;
  });

  return run.immediate();
}