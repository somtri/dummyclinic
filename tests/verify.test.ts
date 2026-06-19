import { describe, expect, it } from "vitest";
import { getStore, resetMutable } from "@/lib/store";
import { verify } from "@/lib/verify";

describe("clinic verify", () => {
  it("fails when no appointment", () => {
    resetMutable();
    const result = verify({ service: "Dental Cleaning" });
    expect(result.passed).toBe(false);
  });

  it("passes with matching latest appointment", () => {
    resetMutable();
    const slot = getStore().slots[0];
    slot.status = "booked";
    getStore().appointments.push({
      id: "apt_1",
      slotId: slot.id,
      serviceId: slot.serviceId,
      providerId: slot.providerId,
      name: "Test",
      email: "test@example.com",
      phone: "555",
      reason: "test",
      status: "booked"
    });
    const svc = getStore().services.find((s) => s.id === slot.serviceId)!;
    const result = verify({ service: svc.name, status: "booked" });
    expect(result.passed).toBe(true);
  });
});
