import { listAvailability } from "@/lib/backend";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const p = new URL(request.url).searchParams;
  const serviceId = p.get("serviceId");
  const providerId = p.get("providerId");
  const afterTime = p.get("afterTime");
  const rows = await listAvailability({ serviceId, providerId, afterTime });
  return NextResponse.json({ slots: rows });
}
