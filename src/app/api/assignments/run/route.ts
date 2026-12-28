import { getDb } from "@/lib/db";
import { runAssignment } from "@/lib/run-assignment";

export function POST(): Response {
  return Response.json(runAssignment(getDb()));
}