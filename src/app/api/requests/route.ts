import { z } from "zod";
import { createRequest } from "@/lib/create-request";
import { getDb } from "@/lib/db";
import { listRequests } from "@/lib/queries";
import { createRequestSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export function GET(): Response {
  return Response.json(listRequests(getDb()));
}

export async function POST(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be valid JSON" }, { status: 400 });
  }

  const parsed = createRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", details: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  try {
    return Response.json(createRequest(getDb(), parsed.data), { status: 201 });
  } catch (error) {
    console.error("Failed to create request", error);
    return Response.json({ error: "Could not save the request. Please try again." }, { status: 500 });
  }
}
