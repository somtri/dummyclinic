import { providers, services, slots } from "@/db/seed-data";
import type { Appointment } from "@/lib/types";

type State = {
  services: typeof services;
  providers: typeof providers;
  slots: typeof slots;
  appointments: Appointment[];
  auditEvents: Array<{ id: string; action: string }>;
};

const g = globalThis as typeof globalThis & { __dummyclinic?: State };

function init(): State {
  return { services, providers, slots: slots.map((s) => ({ ...s })), appointments: [], auditEvents: [] };
}

export function getStore() {
  if (!g.__dummyclinic) g.__dummyclinic = init();
  return g.__dummyclinic;
}

export function resetMutable() {
  const s = getStore();
  s.appointments = [];
  s.auditEvents = [];
  s.slots = slots.map((row) => ({ ...row, status: "available" }));
}

export function log(action: string) {
  getStore().auditEvents.push({ id: `evt_${Date.now()}`, action });
}
