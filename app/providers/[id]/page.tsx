"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Provider = { name: string; specialty: string; rating: number; location: string };

export default function ProviderDetail() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const [provider, setProvider] = useState<Provider | null>(null);
  useEffect(() => {
    if (!id) return;
    fetch(`/api/providers/${id}`).then((r) => r.json()).then((d) => setProvider(d.provider ?? null));
  }, [id]);
  if (!provider) return <p>Loading provider...</p>;
  return (
    <section className="rounded border bg-white p-4">
      <h1 className="text-2xl font-semibold">{provider.name}</h1>
      <p>{provider.specialty} • {provider.location}</p>
      <p className="text-sm">Rating: {provider.rating}</p>
    </section>
  );
}
