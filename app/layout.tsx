import "./globals.css";
import Link from "next/link";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-semibold">DummyClinic</Link>
            <div className="flex gap-4 text-sm">
              <Link href="/services">Services</Link>
              <Link href="/providers">Providers</Link>
              <Link href="/book">Book</Link>
              <Link href="/appointments">Appointments</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
