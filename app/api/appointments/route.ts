import { createAppointmentSchema } from "@/lib/validators";
import { getStore, log } from "@/lib/store";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ appointments: getStore().appointments });
}

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = createAppointmentSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  const s = getStore();
  const slot = s.slots.find((row) => row.id === parsed.data.slotId);
  if (!slot) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (slot.status !== "available") return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });
  slot.status = "booked";
  const appointment = {
    id: `apt_${Date.now()}`,
    slotId: slot.id,
    serviceId: slot.serviceId,
    providerId: slot.providerId,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    reason: parsed.data.reason,
    status: "booked" as const
  };
  s.appointments.push(appointment);
  log("appointment_booked");
  return NextResponse.json({ appointment }, { status: 201 });
}
