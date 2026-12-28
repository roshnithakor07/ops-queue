import type Database from "better-sqlite3";
import type { Agent, QueueRequest } from "./types";

export function listAgents(db: Database.Database): Agent[] {
  const rows = db
    .prepare("SELECT id, name, skills, capacity_points AS capacityPoints FROM agents ORDER BY id")
    .all() as (Omit<Agent, "skills"> & { skills: string })[];

  return rows.map((row) => ({ ...row, skills: JSON.parse(row.skills) }));
}

export function listRequests(db: Database.Database): QueueRequest[] {
  return db
    .prepare(
      `SELECT id, title, priority, skill,
              created_at AS createdAt,
              effort_points AS effortPoints,
              assigned_agent_id AS assignedAgentId,
              unassigned_reason AS unassignedReason
       FROM requests
       ORDER BY priority, created_at, id`,
    )
    .all() as QueueRequest[];
}