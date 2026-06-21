import { providers, services, slots } from "@/db/seed-data";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  for (const service of services) {
    await pool.query(
      `insert into services (id, name, category, description, duration_minutes, starting_price_cents, created_at)
       values ($1,$2,$3,$4,$5,$6,now())
       on conflict (id) do update set
         name=excluded.name,
         category=excluded.category,
         description=excluded.description,
         duration_minutes=excluded.duration_minutes,
         starting_price_cents=excluded.starting_price_cents`,
      [service.id, service.name, service.category, `${service.name} benchmark service`, service.durationMinutes, service.startingPriceCents]
    );
  }
  for (const provider of providers) {
    await pool.query(
      `insert into providers (id, name, specialty, bio, rating, location, created_at)
       values ($1,$2,$3,'Benchmark provider',$4,$5,now())
       on conflict (id) do update set name=excluded.name, specialty=excluded.specialty, rating=excluded.rating, location=excluded.location`,
      [provider.id, provider.name, provider.specialty, provider.rating, provider.location]
    );
  }
  for (const slot of slots) {
    await pool.query(
      `insert into availability_slots (id, provider_id, service_id, start_time, end_time, status, seed_batch, created_at)
       values ($1,$2,$3,$4,$5,'available','seed_v1',now())
       on conflict (id) do update set
         provider_id=excluded.provider_id,
         service_id=excluded.service_id,
         start_time=excluded.start_time,
         end_time=excluded.end_time`,
      [slot.id, slot.providerId, slot.serviceId, slot.startTime, slot.endTime]
    );
  }
  await pool.end();
  console.log(`seeded ${services.length} services, ${providers.length} providers, ${slots.length} slots`);
}

main().catch((error) => {
  console.error("seed failed");
  console.error(error instanceof Error ? error.message : "unknown_error");
  process.exit(1);
});
