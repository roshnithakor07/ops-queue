import { getDb } from "@/lib/db";
import { listAgents } from "@/lib/queries";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(listAgents(getDb()));
}