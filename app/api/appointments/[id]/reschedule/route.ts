import { rescheduleAppointment } from "@/lib/backend";
import { rescheduleSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const payload = await request.json().catch(() => null);
  const parsed = rescheduleSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: "invalid_input" }, { status: 400 });

  const result = await rescheduleAppointment(id, parsed.data.newSlotId);
  if (result.error === "not_found") return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (result.error === "slot_not_found") return NextResponse.json({ error: "slot_not_found" }, { status: 404 });
  if (result.error === "slot_unavailable") return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });
  return NextResponse.json({ appointment: result.appointment });
}
