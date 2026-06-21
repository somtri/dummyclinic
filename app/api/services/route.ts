import { listServices } from "@/lib/backend";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ services: await listServices() });
}
