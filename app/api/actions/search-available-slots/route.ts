import { NextResponse } from "next/server";
import { requireCapability } from "@/lib/actions-middleware";
import { listAvailability } from "@/lib/backend";

export async function GET(request: Request) {
  const { error, cap } = requireCapability(request.headers.get("authorization"), "clinic:read");
  if (error) return error;

  const url = new URL(request.url);
  const serviceId = url.searchParams.get("serviceId");
  const afterTime = url.searchParams.get("afterTime"); // HH:MM format

  const all = await listAvailability({ serviceId, afterTime });
  const slots = all.slice(0, 20);

  void cap;

  return NextResponse.json({ slots });
}
