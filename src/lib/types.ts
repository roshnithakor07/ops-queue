export const SKILLS = ["api", "ui", "data", "security"] as const;
export type Skill = (typeof SKILLS)[number];
export type Priority = 1 | 2 | 3;
export type UnassignedReason = "no_matching_skill" | "no_capacity";

export type Agent = {
  id: string;
  name: string;
  skills: Skill[];
  capacityPoints: number;
};

export type QueueRequest = {
  id: string;
  title: string;
  priority: Priority;
  createdAt: string;
  skill: Skill;
  effortPoints: number;
  assignedAgentId: string | null;
  unassignedReason: UnassignedReason | null;
};

export type Decision =
  | { requestId: string; assignedAgentId: string; unassignedReason: null }
  | { requestId: string; assignedAgentId: null; unassignedReason: UnassignedReason };

export type RunSummary = {
  assignedCount: number;
  unassigned: { id: string; reason: UnassignedReason }[];
};