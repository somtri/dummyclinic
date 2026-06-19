"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Appointment = { id: string; status: string };

export default function AppointmentsPage() {
  const [rows, setRows] = useState<Appointment[]>([]);
  useEffect(() => {
    fetch("/api/appointments").then((r) => r.json()).then((d) => setRows(d.appointments ?? []));
  }, []);

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Appointments</h1>
      {!rows.length ? <p className="rounded border bg-white p-3">No appointments yet.</p> : null}
      {rows.map((row) => (
        <article key={row.id} className="rounded border bg-white p-3">
          <p>{row.id}</p>
          <p className="text-sm">Status: {row.status}</p>
          <Link className="text-sm underline" href={`/appointments/${row.id}`}>Open</Link>
        </article>
      ))}
    </section>
  );
}
