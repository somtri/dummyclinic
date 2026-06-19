import { getStore } from "@/lib/store";

export function verify(expect: { service?: string; afterTime?: string; status?: string }) {
  const s = getStore();
  const latest = s.appointments[s.appointments.length - 1];
  const checks: Array<{ name: string; passed: boolean; actual?: unknown; expected?: unknown }> = [];

  checks.push({ name: "appointment_exists", passed: Boolean(latest) });
  if (!latest) return { passed: false, checks };

  const service = s.services.find((row) => row.id === latest.serviceId);
  const slot = s.slots.find((row) => row.id === latest.slotId);

  if (expect.service) checks.push({ name: "service_matches", passed: service?.name === expect.service, actual: service?.name, expected: expect.service });
  if (expect.status) checks.push({ name: "status_matches", passed: latest.status === expect.status, actual: latest.status, expected: expect.status });
  if (expect.afterTime && slot) {
    const hhmm = slot.startTime.slice(11, 16);
    checks.push({ name: "time_after", passed: hhmm >= expect.afterTime, actual: hhmm, expected: expect.afterTime });
  }
  return { passed: checks.every((c) => c.passed), checks };
}
