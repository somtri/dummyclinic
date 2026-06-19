import type { Provider, Service, Slot } from "@/lib/types";

export const services: Service[] = [
  { id: "svc_001", name: "Dental Cleaning", category: "dental", durationMinutes: 45, startingPriceCents: 9000 },
  { id: "svc_002", name: "Consultation", category: "general", durationMinutes: 30, startingPriceCents: 7000 },
  { id: "svc_003", name: "Physical Therapy Evaluation", category: "pt", durationMinutes: 60, startingPriceCents: 11000 },
  { id: "svc_004", name: "Follow-up Visit", category: "general", durationMinutes: 25, startingPriceCents: 6000 },
  { id: "svc_005", name: "Eye Exam", category: "vision", durationMinutes: 35, startingPriceCents: 8500 },
  { id: "svc_006", name: "Wellness Check", category: "preventive", durationMinutes: 40, startingPriceCents: 9500 }
];

export const providers: Provider[] = [
  { id: "prov_001", name: "Dr. Morgan Lee", specialty: "Dental", rating: 4.8, location: "Downtown" },
  { id: "prov_002", name: "Dr. Avery Patel", specialty: "General", rating: 4.7, location: "Northside" },
  { id: "prov_003", name: "Dr. Jamie Chen", specialty: "Physical Therapy", rating: 4.9, location: "Downtown" }
];

export const slots: Slot[] = Array.from({ length: 30 }).map((_, i) => {
  const day = 22 + Math.floor(i / 5);
  const hour = 9 + (i % 5) * 2;
  const service = services[i % services.length];
  const provider = providers[i % providers.length];
  const start = new Date(`2026-06-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:00:00.000Z`);
  const end = new Date(start.getTime() + service.durationMinutes * 60000);
  return {
    id: `slot_${String(i + 1).padStart(3, "0")}`,
    providerId: provider.id,
    serviceId: service.id,
    startTime: start.toISOString(),
    endTime: end.toISOString(),
    status: "available"
  };
});
