import { NextResponse } from "next/server";
import { requireCapability } from "@/lib/actions-middleware";
import { listAppointments } from "@/lib/backend";

export async function GET(request: Request) {
  const { error, cap } = requireCapability(request.headers.get("authorization"), "clinic:book");
  if (error) return error;

  const appointments = await listAppointments(cap!.sessionId);

  return NextResponse.json({ appointments });
}
