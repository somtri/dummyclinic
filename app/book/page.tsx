"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Service = { id: string; name: string };
type Slot = { id: string; startTime: string; providerId: string };

export default function BookPage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [afterTime, setAfterTime] = useState("14:00");
  const [slots, setSlots] = useState<Slot[]>([]);

  useEffect(() => {
    fetch("/api/services").then((r) => r.json()).then((d) => setServices(d.services ?? []));
  }, []);

  async function search() {
    const params = new URLSearchParams({ serviceId, afterTime });
    const res = await fetch(`/api/availability?${params.toString()}`);
    const data = await res.json();
    setSlots(data.slots ?? []);
  }

  function choose(slotId: string) {
    router.push(`/book/confirm?slotId=${slotId}`);
  }

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Find availability</h1>
      <div className="rounded border bg-white p-3">
        <select className="rounded border px-2 py-1" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          <option value="">Select service</option>
          {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
        </select>
        <input className="ml-2 rounded border px-2 py-1" value={afterTime} onChange={(e) => setAfterTime(e.target.value)} />
        <button className="ml-2 rounded bg-sky-700 px-3 py-1 text-white" onClick={search}>Search</button>
      </div>
      {!slots.length ? <p className="rounded border bg-white p-3">No slots yet. Run search.</p> : null}
      {slots.map((slot) => (
        <article key={slot.id} className="flex items-center justify-between rounded border bg-white p-3">
          <p>{slot.startTime}</p>
          <button className="rounded border px-3 py-1" onClick={() => choose(slot.id)}>Choose slot</button>
        </article>
      ))}
    </section>
  );
}
