import { readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const sql = readFileSync(path.join(process.cwd(), "sql", "schema.sql"), "utf8");
await pool.query(sql);
await pool.end();
console.log("dummyclinic migrations applied");
