import type Database from "better-sqlite3";
import type { Agent, QueueRequest } from "./types";

// SQLite has no array type, so skills come back as a JSON string.
type AgentRow = Omit<Agent, "skills"> & { skills: string };

export function listAgents(db: Database.Database): Agent[] {
  const rows = db
    .prepare<[], AgentRow>(
      "SELECT id, name, skills, capacity_points AS capacityPoints FROM agents ORDER BY id",
    )
    .all();

  return rows.map((row): Agent => ({ ...row, skills: JSON.parse(row.skills) as Agent["skills"] }));
}

export function listRequests(db: Database.Database): QueueRequest[] {
  return db
    .prepare<[], QueueRequest>(
      `SELECT id, title, priority, skill,
              created_at AS createdAt,
              effort_points AS effortPoints,
              assigned_agent_id AS assignedAgentId,
              unassigned_reason AS unassignedReason
       FROM requests
       ORDER BY priority, created_at, id`,
    )
    .all();
}