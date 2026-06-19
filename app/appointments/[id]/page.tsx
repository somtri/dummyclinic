"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Appointment = { id: string; status: string };

export default function AppointmentDetail() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [newSlotId, setNewSlotId] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    if (!id) return;
    const data = await fetch(`/api/appointments/${id}`).then((r) => r.json());
    setAppointment(data.appointment ?? null);
  }

  useEffect(() => { load(); }, [id]);

  async function cancel() {
    const res = await fetch(`/api/appointments/${id}/cancel`, { method: "POST" });
    setMsg(res.ok ? "Cancelled appointment." : "Cancel failed.");
    await load();
  }

  async function reschedule() {
    const res = await fetch(`/api/appointments/${id}/reschedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newSlotId })
    });
    setMsg(res.ok ? "Rescheduled appointment." : "Reschedule failed.");
    await load();
  }

  if (!appointment) return <p>Loading appointment...</p>;

  return (
    <section className="space-y-3 rounded border bg-white p-4">
      <h1 className="text-2xl font-semibold">Appointment {appointment.id}</h1>
      <p>Status: {appointment.status}</p>
      <button className="rounded border px-3 py-1" onClick={cancel}>Cancel appointment</button>
      <div className="space-x-2">
        <input className="rounded border px-2 py-1" placeholder="New slot ID" value={newSlotId} onChange={(e) => setNewSlotId(e.target.value)} />
        <button className="rounded border px-3 py-1" onClick={reschedule}>Reschedule</button>
      </div>
      {msg ? <p className="text-sm">{msg}</p> : null}
    </section>
  );
}
