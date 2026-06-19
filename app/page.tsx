import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-3">
      <h1 className="text-3xl font-bold">DummyClinic</h1>
      <p>Human-facing appointment booking benchmark website.</p>
      <Link href="/book" className="inline-block rounded bg-sky-700 px-4 py-2 text-white">Book appointment</Link>
    </section>
  );
}
