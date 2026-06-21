import { getAppointment } from "@/lib/backend";
import { NextResponse } from "next/server";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const appointment = await getAppointment(id);
  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ appointment });
}
