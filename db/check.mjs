import { Pool } from "pg";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
await pool.query("select 1");
await pool.end();
console.log("dummyclinic database reachable");
