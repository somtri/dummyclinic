import { Pool } from "pg";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
await pool.query("begin");
try {
  await pool.query("delete from appointments");
  await pool.query("update availability_slots set status = 'available'");
  await pool.query("delete from audit_events");
  await pool.query("commit");
} catch (error) {
  await pool.query("rollback");
  throw error;
} finally {
  await pool.end();
}
console.log("dummyclinic mutable state reset");
