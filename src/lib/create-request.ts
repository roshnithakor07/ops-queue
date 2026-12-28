import type Database from "better-sqlite3";
import type { QueueRequest } from "./types";
import type { CreateRequestInput } from "./validation";

export function createRequest(db: Database.Database, input: CreateRequestInput): QueueRequest {
  // One transaction, so two requests can never get the same ID.
  const insert = db.transaction((): QueueRequest => {
    const row = db
      .prepare<[], { last: number | null }>(
        "SELECT MAX(CAST(SUBSTR(id, 2) AS INTEGER)) AS last FROM requests",
      )
      .get();

    const request: QueueRequest = {
      ...input,
      id: `R${(row?.last ?? 100) + 1}`,
      createdAt: new Date().toISOString(),
      assignedAgentId: null,
      unassignedReason: null,
    };

    db.prepare<[QueueRequest]>(
      `INSERT INTO requests (id, title, priority, created_at, skill, effort_points)
       VALUES (@id, @title, @priority, @createdAt, @skill, @effortPoints)`,
    ).run(request);

    return request;
  });

  return insert.immediate();
}