import { getStore, log } from "@/lib/store";
import { rescheduleSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const payload = await request.json().catch(() => null);
  const parsed = rescheduleSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: "invalid_input" }, { status: 400 });

  const s = getStore();
  const appt = s.appointments.find((a) => a.id === id);
  if (!appt) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const oldSlot = s.slots.find((x) => x.id === appt.slotId);
  const newSlot = s.slots.find((x) => x.id === parsed.data.newSlotId);
  if (!newSlot) return NextResponse.json({ error: "slot_not_found" }, { status: 404 });
  if (newSlot.status !== "available") return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });

  if (oldSlot) oldSlot.status = "available";
  newSlot.status = "booked";
  appt.slotId = newSlot.id;
  appt.serviceId = newSlot.serviceId;
  appt.providerId = newSlot.providerId;
  appt.status = "rescheduled";
  log("appointment_rescheduled");
  return NextResponse.json({ appointment: appt });
}
