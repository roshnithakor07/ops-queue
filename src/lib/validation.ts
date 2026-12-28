import { z } from "zod";
import { SKILLS } from "./types";

// Count characters the same way SQLite's length() does, so emoji don't slip past one check.
const charCount = (value: string): number => [...value].length;

export const createRequestSchema = z.strictObject({
  title: z
    .string()
    .trim()
    .refine((t) => charCount(t) >= 3 && charCount(t) <= 120, "Title must be 3-120 characters"),
  priority: z.literal([1, 2, 3], "Priority must be 1, 2 or 3"),
  skill: z.enum(SKILLS, "Skill must be api, ui, data or security"),
  effortPoints: z
    .int("Effort must be a whole number")
    .min(1, "Effort must be at least 1")
    .max(5, "Effort must be at most 5"),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;