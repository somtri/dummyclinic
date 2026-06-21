import { describe, expect, it } from "vitest";
import { verifyByTaskId } from "@/lib/tasks";
import { getStore, resetMutable } from "@/lib/store";

function chicagoHHMM(isoString: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  })
    .format(new Date(isoString))
    .replace(/\u200E/g, "");
}

function earliestDentalAfter2pm() {
  const service = getStore().services.find((s) => s.name === "Dental Cleaning")!;
  return getStore()
    .slots.filter((s) => {
      const dateStr = s.startTime.slice(0, 10);
      return (
        s.serviceId === service.id &&
        dateStr >= "2026-06-22" &&
        dateStr <= "2026-06-28" &&
        chicagoHHMM(s.startTime) >= "14:00"
      );
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())[0];
}

describe("clinic_001 canonical verification", () => {
  it("passes for earliest qualifying dental cleaning slot", async () => {
    resetMutable();
    const slot = earliestDentalAfter2pm();
    getStore().appointments = [
      {
        id: "apt_1",
        slotId: slot.id,
        serviceId: slot.serviceId,
        providerId: slot.providerId,
        name: "Test",
        email: "test@example.com",
        phone: "5550101",
        reason: "routine",
        status: "booked"
      }
    ];
    const result = await verifyByTaskId("clinic_001");
    if ("error" in result) throw new Error("unexpected");
    expect(result.result.passed).toBe(true);
  });

  it("fails for later qualifying slot", async () => {
    resetMutable();
    const service = getStore().services.find((s) => s.name === "Dental Cleaning")!;
    const slots = getStore()
      .slots.filter((s) => chicagoHHMM(s.startTime) >= "14:00" && s.serviceId === service.id)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    const later = slots[1];
    getStore().appointments = [
      {
        id: "apt_1",
        slotId: later.id,
        serviceId: later.serviceId,
        providerId: later.providerId,
        name: "Test",
        email: "test@example.com",
        phone: "5550101",
        reason: "routine",
        status: "booked"
      }
    ];
    const result = await verifyByTaskId("clinic_001");
    if ("error" in result) throw new Error("unexpected");
    expect(result.result.passed).toBe(false);
  });

  it("fails when status is changed", async () => {
    resetMutable();
    const slot = earliestDentalAfter2pm();
    getStore().appointments = [
      {
        id: "apt_1",
        slotId: slot.id,
        serviceId: slot.serviceId,
        providerId: slot.providerId,
        name: "Test",
        email: "test@example.com",
        phone: "5550101",
        reason: "routine",
        status: "rescheduled"
      }
    ];
    const result = await verifyByTaskId("clinic_001");
    if ("error" in result) throw new Error("unexpected");
    expect(result.result.checks.find((c) => c.name === "no_status_changes")?.passed).toBe(false);
  });
});
