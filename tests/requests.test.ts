import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createRequest } from "../src/lib/create-request";
import { createDb } from "../src/lib/db";
import { listRequests } from "../src/lib/queries";
import { createRequestSchema, type CreateRequestInput } from "../src/lib/validation";

const valid: CreateRequestInput = {
  title: "Fix login",
  priority: 1,
  skill: "api",
  effortPoints: 2,
};

describe("createRequestSchema", () => {
  it("accepts a valid request and trims the title", () => {
    const result = createRequestSchema.parse({ ...valid, title: "  Fix login  " });
    expect(result.title).toBe("Fix login");
  });

  it.each([
    ["short title", { title: "ab" }],
    ["blank title", { title: "     " }],
    ["long title", { title: "a".repeat(121) }],
    ["bad priority", { priority: 4 }],
    ["priority as text", { priority: "1" }],
    ["unknown skill", { skill: "devops" }],
    ["zero effort", { effortPoints: 0 }],
    ["effort above 5", { effortPoints: 6 }],
    ["decimal effort", { effortPoints: 1.5 }],
    ["client-supplied id", { id: "R1" }],
  ])("rejects %s", (_name, override) => {
    expect(createRequestSchema.safeParse({ ...valid, ...override }).success).toBe(false);
  });
});

describe("createRequest", () => {
  it("generates the next ID and a createdAt", () => {
    const db = createDb(":memory:");
    expect(createRequest(db, valid).id).toBe("R110");
    const second = createRequest(db, valid);
    expect(second.id).toBe("R111");
    expect(Date.parse(second.createdAt)).not.toBeNaN();
  });

  it("keeps data after the database is reopened, without seeding twice", () => {
    const dir = mkdtempSync(join(tmpdir(), "ops-queue-"));
    const path = join(dir, "test.db");

    const first = createDb(path);
    createRequest(first, valid);
    first.close();

    const second = createDb(path);
    expect(listRequests(second)).toHaveLength(10);
    second.close();

    rmSync(dir, { recursive: true });
  });
});