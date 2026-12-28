import type Database from "better-sqlite3";
import { planAssignments } from "./assignment";
import { listAgents, listRequests } from "./queries";

export function runAssignment(db: Database.Database) {
  return db
    .transaction(() => {
      const decisions = planAssignments(listAgents(db), listRequests(db));
      const update = db.prepare(
        `UPDATE requests
         SET assigned_agent_id = @assignedAgentId, unassigned_reason = @unassignedReason
         WHERE id = @requestId AND assigned_agent_id IS NULL`,
      );
      for (const decision of decisions) update.run(decision);

      return {
        assignedCount: decisions.filter((d) => d.assignedAgentId !== null).length,
        unassigned: decisions
          .filter((d) => d.assignedAgentId === null)
          .map((d) => ({ id: d.requestId, reason: d.unassignedReason })),
      };
    })
    .immediate();
}