import { getDb } from "@/lib/db";
import { listRequests } from "@/lib/queries";

export const dynamic = "force-dynamic";

export function GET(): Response {
  return Response.json(listRequests(getDb()));
}