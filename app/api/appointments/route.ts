import { createAppointmentSchema } from "@/lib/validators";
import { createAppointment, listAppointments } from "@/lib/backend";
import { getSessionId } from "@/lib/session";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const sessionId = getSessionId(request);
  return NextResponse.json({ appointments: await listAppointments(sessionId) });
}

export async function POST(request: Request) {
  const sessionId = getSessionId(request);
  const payload = await request.json().catch(() => null);
  const parsed = createAppointmentSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  const result = await createAppointment(parsed.data, sessionId);
  if (result.error === "not_found") return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (result.error === "slot_unavailable") return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });
  return NextResponse.json({ appointment: result.appointment }, { status: 201 });
}
