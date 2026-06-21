import { NextResponse } from "next/server";
import { requireCapability } from "@/lib/actions-middleware";
import { createAppointment } from "@/lib/backend";

export async function POST(request: Request) {
  const { error, cap } = requireCapability(request.headers.get("authorization"), "clinic:book");
  if (error) return error;

  const body = await request.json().catch(() => ({}));
  const { slotId, name, email, phone, reason } = body as {
    slotId?: string;
    name?: string;
    email?: string;
    phone?: string;
    reason?: string;
  };

  if (!slotId || !name || !email || !phone || !reason) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const result = await createAppointment({ slotId, name, email, phone, reason }, cap!.sessionId);
  if ("error" in result) {
    const status = result.error === "not_found" ? 404 : 409;
    return NextResponse.json({ error: result.error }, { status });
  }

  const auditReceipt = { action: "book_appointment", sessionId: "[redacted]", at: new Date().toISOString() };
  return NextResponse.json({ appointment: result.appointment, auditReceipt });
}
