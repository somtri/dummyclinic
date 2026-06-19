"use client";

import { useEffect, useState } from "react";

type Service = { id: string; name: string; durationMinutes: number; category: string };

export default function ServicesPage() {
  const [rows, setRows] = useState<Service[]>([]);
  useEffect(() => {
    fetch("/api/services").then((r) => r.json()).then((d) => setRows(d.services ?? []));
  }, []);

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Services</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((s) => (
          <article key={s.id} className="rounded border bg-white p-3">
            <h2 className="font-medium">{s.name}</h2>
            <p className="text-sm">{s.category} • {s.durationMinutes} min</p>
          </article>
        ))}
      </div>
    </section>
  );
}
