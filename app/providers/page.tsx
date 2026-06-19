"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Provider = { id: string; name: string; specialty: string; rating: number; location: string };

export default function ProvidersPage() {
  const [rows, setRows] = useState<Provider[]>([]);
  useEffect(() => {
    fetch("/api/providers").then((r) => r.json()).then((d) => setRows(d.providers ?? []));
  }, []);

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Providers</h1>
      {rows.map((p) => (
        <article key={p.id} className="rounded border bg-white p-3">
          <h2 className="font-medium">{p.name}</h2>
          <p className="text-sm">{p.specialty} • {p.location} • {p.rating}</p>
          <Link className="text-sm underline" href={`/providers/${p.id}`}>View provider</Link>
        </article>
      ))}
    </section>
  );
}
