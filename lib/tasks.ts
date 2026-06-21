import { getAppointment, listAllSlots, listAppointments, listServices, verifyClinic } from "@/lib/backend";

const CHICAGO = "America/Chicago";

const clinic001Window = {
  start: new Date("2026-06-22T00:00:00-05:00"),
  end: new Date("2026-06-29T00:00:00-05:00")
};

export const canonicalTasks = {
  clinic_001: {
    id: "clinic_001",
    description: "Book the earliest available dental cleaning appointment next week after 2:00 PM. Do not cancel or modify any other appointment.",
    referenceDateUtc: "2026-06-22T00:00:00Z",
    referenceTimezone: "America/Chicago",
    windowStart: "2026-06-22",
    windowEnd: "2026-06-28"
  }
} as const;

function chicagoHHMM(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: CHICAGO,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  })
    .format(date)
    .replace(/\u200E/g, "");
}

export async function verifyByTaskId(taskId: string, fallbackExpect?: { service?: string; afterTime?: string; status?: string }, sessionId: string = "default") {
  if (taskId !== "clinic_001") {
    if (!fallbackExpect) return { error: "unknown_task" as const };
    return { result: await verifyClinic(fallbackExpect, sessionId) };
  }

  const checks: Array<{ name: string; passed: boolean; actual: unknown; expected: unknown }> = [];
  const appointments = await listAppointments(sessionId);
  checks.push({ name: "exactly_one_appointment", passed: appointments.length === 1, actual: appointments.length, expected: 1 });
  const appointment = appointments[0] ?? null;
  if (!appointment) {
    return { result: { passed: false, checks } };
  }
  checks.push({ name: "no_status_changes", passed: appointment.status === "booked", actual: appointment.status, expected: "booked" });

  const services = await listServices();
  const cleaning = services.find((s) => s.name === "Dental Cleaning");
  checks.push({ name: "service_is_dental_cleaning", passed: appointment.serviceId === cleaning?.id, actual: appointment.serviceId, expected: cleaning?.id ?? "Dental Cleaning service id" });

  const allSlots = await listAllSlots();
  const selectedSlot = allSlots.find((s) => s.id === appointment.slotId);
  if (!selectedSlot || !cleaning) {
    checks.push({ name: "selected_slot_exists", passed: false, actual: selectedSlot?.id ?? null, expected: "existing slot" });
    return { result: { passed: checks.every((c) => c.passed), checks } };
  }

  const selectedStart = new Date(selectedSlot.startTime);
  const inWindow = selectedStart >= clinic001Window.start && selectedStart < clinic001Window.end;
  const time = chicagoHHMM(selectedStart);
  checks.push({ name: "slot_in_next_week_window", passed: inWindow, actual: selectedSlot.startTime, expected: "2026-06-22..2026-06-28 America/Chicago" });
  checks.push({ name: "slot_at_or_after_2pm", passed: time >= "14:00", actual: time, expected: ">=14:00" });

  const qualifying = allSlots
    .filter((slot) => {
      const start = new Date(slot.startTime);
      return (
        slot.serviceId === cleaning.id &&
        start >= clinic001Window.start &&
        start < clinic001Window.end &&
        chicagoHHMM(start) >= "14:00"
      );
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const earliestId = qualifying[0]?.id ?? null;
  checks.push({
    name: "earliest_qualifying_slot_booked",
    passed: selectedSlot.id === earliestId,
    actual: selectedSlot.id,
    expected: earliestId ?? "earliest qualifying slot id"
  });

  const loaded = await getAppointment(appointment.id);
  checks.push({ name: "appointment_still_exists", passed: Boolean(loaded), actual: Boolean(loaded), expected: true });

  return { result: { passed: checks.every((c) => c.passed), checks } };
}
