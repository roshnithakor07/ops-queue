import { describe, expect, it } from "vitest";
import { planAssignments } from "../src/lib/assignment";
import { createDb } from "../src/lib/db";
import { listRequests } from "../src/lib/queries";
import { runAssignment } from "../src/lib/run-assignment";
import type { Agent, QueueRequest } from "../src/lib/types";

const agent = (id: string, capacityPoints: number, skills: Agent["skills"] = ["api"]): Agent => ({
  id,
  name: id,
  skills,
  capacityPoints,
});

const request = (id: string, overrides: Partial<QueueRequest> = {}): QueueRequest => ({
  id,
  title: "Test request",
  priority: 1,
  createdAt: "2026-11-10T09:00:00Z",
  skill: "api",
  effortPoints: 1,
  assignedAgentId: null,
  unassignedReason: null,
  ...overrides,
});

describe("planAssignments", () => {
  it("records no_matching_skill when no agent has the skill", () => {
    const [d] = planAssignments([agent("A1", 5)], [request("R1", { skill: "security" })]);
    expect(d.unassignedReason).toBe("no_matching_skill");
  });

  it("records no_capacity when skilled agents are too full", () => {
    const [d] = planAssignments([agent("A1", 2)], [request("R1", { effortPoints: 3 })]);
    expect(d.unassignedReason).toBe("no_capacity");
  });

  it("counts existing assignments against capacity", () => {
    const decisions = planAssignments(
      [agent("A1", 3)],
      [request("R1", { assignedAgentId: "A1", effortPoints: 3 }), request("R2")],
    );
    expect(decisions).toEqual([
      { requestId: "R2", assignedAgentId: null, unassignedReason: "no_capacity" },
    ]);
  });

  it("picks the agent with the most remaining capacity", () => {
    const [d] = planAssignments([agent("A1", 2), agent("A2", 5)], [request("R1")]);
    expect(d.assignedAgentId).toBe("A2");
  });

  it("breaks capacity ties by lowest agent ID", () => {
    const [d] = planAssignments([agent("A2", 3), agent("A1", 3)], [request("R1")]);
    expect(d.assignedAgentId).toBe("A1");
  });

  it("orders by priority, then createdAt, then ID", () => {
    const decisions = planAssignments(
      [agent("A1", 10)],
      [
        request("R0", { priority: 2 }),
        request("R1", { createdAt: "2026-11-10T10:00:00Z" }),
        request("R3"),
        request("R2"),
      ],
    );
    expect(decisions.map((d) => d.requestId)).toEqual(["R2", "R3", "R1", "R0"]);
  });
});

describe("runAssignment", () => {
  it("produces the expected result for the seed data", () => {
    const db = createDb(":memory:");
    const summary = runAssignment(db);
    const assigned = Object.fromEntries(
      listRequests(db).map((r) => [r.id, r.assignedAgentId ?? r.unassignedReason]),
    );

    expect(summary.assignedCount).toBe(6);
    expect(assigned).toEqual({
      R101: "A2",
      R102: "A1",
      R103: "A3",
      R104: "A2",
      R105: "no_matching_skill",
      R106: "no_capacity",
      R107: "A1",
      R108: "no_capacity",
      R109: "A2",
    });
  });

  it("changes nothing on a second run", () => {
    const db = createDb(":memory:");
    runAssignment(db);
    const before = listRequests(db);

    const second = runAssignment(db);

    expect(second.assignedCount).toBe(0);
    expect(second.unassigned.map((u) => u.id)).toEqual(["R105", "R106", "R108"]);
    expect(listRequests(db)).toEqual(before);
  });
});
