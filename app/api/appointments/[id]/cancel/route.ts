import { cancelAppointment } from "@/lib/backend";
import { NextResponse } from "next/server";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const result = await cancelAppointment(id);
  if (result.error === "not_found") return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (result.error === "already_cancelled") return NextResponse.json({ error: "already_cancelled" }, { status: 409 });
  return NextResponse.json({ appointment: result.appointment });
}
