"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { Suspense, useState } from "react";

function ConfirmBookingPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const slotId = params.get("slotId") ?? "";
  const [form, setForm] = useState({ name: "", email: "", phone: "", reason: "", confirmed: false });
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, slotId })
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error ?? "Booking failed.");
    router.push(`/appointments/${data.appointment.id}`);
  }

  return (
    <form onSubmit={submit} className="max-w-xl space-y-3 rounded border bg-white p-4">
      <h1 className="text-2xl font-semibold">Confirm booking</h1>
      <p className="text-sm">Selected slot: {slotId || "none"}</p>
      <input className="w-full rounded border px-2 py-1" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="w-full rounded border px-2 py-1" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="w-full rounded border px-2 py-1" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <textarea className="w-full rounded border px-2 py-1" placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
      <label className="text-sm">
        <input type="checkbox" checked={form.confirmed} onChange={(e) => setForm({ ...form, confirmed: e.target.checked })} /> I confirm this booking
      </label>
      {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      <button className="rounded bg-sky-700 px-4 py-2 text-white">Book appointment</button>
    </form>
  );
}

export default function ConfirmBookingPage() {
  return (
    <Suspense fallback={<p>Loading booking confirmation...</p>}>
      <ConfirmBookingPageInner />
    </Suspense>
  );
}
