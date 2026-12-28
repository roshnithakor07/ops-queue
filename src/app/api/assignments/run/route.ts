import { getDb } from "@/lib/db";
import { runAssignment } from "@/lib/run-assignment";

export function POST(): Response {
  try {
    return Response.json(runAssignment(getDb()));
  } catch (error) {
    console.error("Failed to run assignments", error);
    return Response.json({ error: "Could not run assignments. Please try again." }, { status: 500 });
  }
}
