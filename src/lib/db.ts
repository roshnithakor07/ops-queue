import Database from "better-sqlite3";
import seed from "../../data/seed.json";

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    skills TEXT NOT NULL,
    capacity_points INTEGER NOT NULL CHECK (capacity_points >= 0)
  );

  CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 120),
    priority INTEGER NOT NULL CHECK (priority IN (1, 2, 3)),
    created_at TEXT NOT NULL,
    skill TEXT NOT NULL CHECK (skill IN ('api', 'ui', 'data', 'security')),
    effort_points INTEGER NOT NULL CHECK (effort_points BETWEEN 1 AND 5),
    assigned_agent_id TEXT REFERENCES agents(id),
    unassigned_reason TEXT CHECK (unassigned_reason IN ('no_matching_skill', 'no_capacity')),
    CHECK (assigned_agent_id IS NULL OR unassigned_reason IS NULL)
  );
`;

function seedIfEmpty(db: Database.Database): void {
    const row = db.prepare<[], { count: number }>("SELECT COUNT(*) AS count FROM agents").get();
    if (row && row.count > 0) return;

    const insertAgent = db.prepare(
        "INSERT INTO agents (id, name, skills, capacity_points) VALUES (?, ?, ?, ?)",
    );
    const insertRequest = db.prepare(
        `INSERT INTO requests (id, title, priority, created_at, skill, effort_points)
     VALUES (@id, @title, @priority, @createdAt, @skill, @effortPoints)`,
    );

    db.transaction(() => {
        const row = db.prepare("SELECT COUNT(*) AS count FROM agents").get() as { count: number };
        if (row.count > 0) return;

        for (const a of seed.agents) {
            insertAgent.run(a.id, a.name, JSON.stringify(a.skills), a.capacityPoints);
        }
        for (const r of seed.requests) insertRequest.run(r);
    }).immediate();
}

export function createDb(path: string): Database.Database {
    const db = new Database(path);
    db.pragma("foreign_keys = ON");
    db.exec(SCHEMA);
    seedIfEmpty(db);
    return db;
}

let instance: Database.Database | undefined;

export function getDb(): Database.Database {
    instance ??= createDb(process.env.DB_PATH ?? "data/ops-queue.db");
    return instance;
}