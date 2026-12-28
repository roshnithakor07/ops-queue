import type { Priority, UnassignedReason } from "./types";

export const PRIORITY_LABELS: Record<Priority, string> = {
  1: "P1 High",
  2: "P2 Medium",
  3: "P3 Low",
};

export const REASON_LABELS: Record<UnassignedReason, string> = {
  no_matching_skill: "No agent has this skill",
  no_capacity: "No skilled agent has enough capacity",
};