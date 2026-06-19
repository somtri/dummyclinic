export type Service = { id: string; name: string; category: string; durationMinutes: number; startingPriceCents: number };
export type Provider = { id: string; name: string; specialty: string; rating: number; location: string };
export type Slot = { id: string; providerId: string; serviceId: string; startTime: string; endTime: string; status: "available" | "booked" };
export type Appointment = {
  id: string;
  slotId: string;
  serviceId: string;
  providerId: string;
  name: string;
  email: string;
  phone: string;
  reason: string;
  status: "booked" | "rescheduled" | "cancelled";
};
