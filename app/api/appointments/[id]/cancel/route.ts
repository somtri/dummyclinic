import { getStore, log } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const s = getStore();
  const appt = s.appointments.find((a) => a.id === id);
  if (!appt) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (appt.status === "cancelled") return NextResponse.json({ error: "already_cancelled" }, { status: 409 });
  const slot = s.slots.find((x) => x.id === appt.slotId);
  if (slot) slot.status = "available";
  appt.status = "cancelled";
  log("appointment_cancelled");
  return NextResponse.json({ appointment: appt });
}
