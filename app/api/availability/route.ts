import { getStore } from "@/lib/store";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const p = new URL(request.url).searchParams;
  const serviceId = p.get("serviceId");
  const providerId = p.get("providerId");
  const afterTime = p.get("afterTime");
  let rows = getStore().slots.filter((s) => s.status === "available");
  if (serviceId) rows = rows.filter((s) => s.serviceId === serviceId);
  if (providerId) rows = rows.filter((s) => s.providerId === providerId);
  if (afterTime) rows = rows.filter((s) => s.startTime.slice(11, 16) >= afterTime);
  return NextResponse.json({ slots: rows });
}
