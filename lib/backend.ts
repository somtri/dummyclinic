import { providers, services, slots } from "@/db/seed-data";
import { getDb, getStorageMode } from "@/lib/db";
import { getStore, log } from "@/lib/store";

async function ensureSeedData() {
  const db = getDb();
  const svcCount = await db.query("select count(*)::int as count from services");
  if (svcCount.rows[0].count === 0) {
    for (const service of services) {
      await db.query(
        "insert into services (id, name, category, description, duration_minutes, starting_price_cents, created_at) values ($1,$2,$3,$4,$5,$6,now())",
        [service.id, service.name, service.category, `${service.name} benchmark service`, service.durationMinutes, service.startingPriceCents]
      );
    }
  }
  const providerCount = await db.query("select count(*)::int as count from providers");
  if (providerCount.rows[0].count === 0) {
    for (const provider of providers) {
      await db.query(
        "insert into providers (id, name, specialty, bio, rating, location, created_at) values ($1,$2,$3,'Benchmark provider',$4,$5,now())",
        [provider.id, provider.name, provider.specialty, provider.rating, provider.location]
      );
    }
  }
  const slotCount = await db.query("select count(*)::int as count from availability_slots");
  if (slotCount.rows[0].count === 0) {
    for (const slot of slots) {
      await db.query(
        "insert into availability_slots (id, provider_id, service_id, start_time, end_time, status, seed_batch, created_at) values ($1,$2,$3,$4,$5,$6,'seed_v1',now())",
        [slot.id, slot.providerId, slot.serviceId, slot.startTime, slot.endTime, "available"]
      );
    }
  }
}

function mapService(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    durationMinutes: Number(row.duration_minutes),
    startingPriceCents: Number(row.starting_price_cents ?? 0)
  };
}

function mapProvider(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    specialty: String(row.specialty),
    rating: Number(row.rating),
    location: String(row.location)
  };
}

export async function listServices() {
  if (getStorageMode() === "memory") return getStore().services;
  await ensureSeedData();
  const rows = await getDb().query("select * from services order by name asc");
  return rows.rows.map(mapService);
}

export async function listProviders() {
  if (getStorageMode() === "memory") return getStore().providers;
  await ensureSeedData();
  const rows = await getDb().query("select * from providers order by name asc");
  return rows.rows.map(mapProvider);
}

export async function getProvider(providerId: string) {
  if (getStorageMode() === "memory") return getStore().providers.find((p) => p.id === providerId) ?? null;
  await ensureSeedData();
  const result = await getDb().query("select * from providers where id = $1", [providerId]);
  return result.rows[0] ? mapProvider(result.rows[0]) : null;
}

export async function listAvailability(filters: { serviceId?: string | null; providerId?: string | null; afterTime?: string | null }) {
  if (getStorageMode() === "memory") {
    let rows = getStore().slots.filter((s) => s.status === "available");
    if (filters.serviceId) rows = rows.filter((s) => s.serviceId === filters.serviceId);
    if (filters.providerId) rows = rows.filter((s) => s.providerId === filters.providerId);
    if (filters.afterTime) rows = rows.filter((s) => s.startTime.slice(11, 16) >= filters.afterTime!);
    return rows;
  }
  await ensureSeedData();
  const values: unknown[] = [];
  const clauses = ["status = 'available'"];
  if (filters.serviceId) values.push(filters.serviceId), clauses.push(`service_id = $${values.length}`);
  if (filters.providerId) values.push(filters.providerId), clauses.push(`provider_id = $${values.length}`);
  if (filters.afterTime) values.push(filters.afterTime), clauses.push(`to_char(start_time, 'HH24:MI') >= $${values.length}`);
  const result = await getDb().query(
    `select id, provider_id, service_id, start_time, end_time, status
     from availability_slots where ${clauses.join(" and ")} order by start_time asc`,
    values
  );
  return result.rows.map((row) => ({
    id: String(row.id),
    providerId: String(row.provider_id),
    serviceId: String(row.service_id),
    startTime: new Date(String(row.start_time)).toISOString(),
    endTime: new Date(String(row.end_time)).toISOString(),
    status: String(row.status)
  }));
}

export async function listAllSlots() {
  if (getStorageMode() === "memory") return getStore().slots;
  await ensureSeedData();
  const result = await getDb().query(
    "select id, provider_id, service_id, start_time, end_time, status from availability_slots order by start_time asc"
  );
  return result.rows.map((row) => ({
    id: String(row.id),
    providerId: String(row.provider_id),
    serviceId: String(row.service_id),
    startTime: new Date(String(row.start_time)).toISOString(),
    endTime: new Date(String(row.end_time)).toISOString(),
    status: String(row.status)
  }));
}

export async function listAppointments(sessionId: string = "default") {
  if (getStorageMode() === "memory") return getStore().appointments;
  const rows = await getDb().query(
    "select id, slot_id, service_id, provider_id, name, email, phone, reason, status from appointments where benchmark_session_id = $1 order by created_at desc",
    [sessionId]
  );
  return rows.rows.map((row) => ({
    id: String(row.id),
    slotId: String(row.slot_id),
    serviceId: String(row.service_id),
    providerId: String(row.provider_id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    reason: String(row.reason),
    status: String(row.status)
  }));
}

export async function createAppointment(payload: {
  slotId: string;
  name: string;
  email: string;
  phone: string;
  reason: string;
}, sessionId: string = "default") {
  if (getStorageMode() === "memory") {
    const s = getStore();
    const slot = s.slots.find((row) => row.id === payload.slotId);
    if (!slot) return { error: "not_found" as const };
    if (slot.status !== "available") return { error: "slot_unavailable" as const };
    slot.status = "booked";
    const appointment = {
      id: `apt_${Date.now()}`,
      slotId: slot.id,
      serviceId: slot.serviceId,
      providerId: slot.providerId,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      reason: payload.reason,
      status: "booked" as const
    };
    s.appointments.push(appointment);
    log("appointment_booked");
    return { appointment };
  }
  await ensureSeedData();
  const db = getDb();
  const slotRes = await db.query("select id, provider_id, service_id, status from availability_slots where id = $1", [payload.slotId]);
  if (!slotRes.rows[0]) return { error: "not_found" as const };
  if (String(slotRes.rows[0].status) !== "available") return { error: "slot_unavailable" as const };
  const id = `apt_${Date.now()}`;
  await db.query("update availability_slots set status = 'booked' where id = $1", [payload.slotId]);
  await db.query(
    `insert into appointments (id, slot_id, service_id, provider_id, name, email, phone, reason, status, benchmark_session_id, created_at, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,'booked',$9,now(),now())`,
    [id, payload.slotId, slotRes.rows[0].service_id, slotRes.rows[0].provider_id, payload.name, payload.email, payload.phone, payload.reason, sessionId]
  );
  await db.query("insert into audit_events (id, action, entity_type, entity_id, created_at) values ($1,$2,$3,$4,now())", [
    `evt_${Date.now()}`,
    "appointment_booked",
    "appointment",
    id
  ]);
  return {
    appointment: {
      id,
      slotId: payload.slotId,
      serviceId: String(slotRes.rows[0].service_id),
      providerId: String(slotRes.rows[0].provider_id),
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      reason: payload.reason,
      status: "booked"
    }
  };
}

export async function getAppointment(id: string) {
  if (getStorageMode() === "memory") return getStore().appointments.find((a) => a.id === id) ?? null;
  const rows = await getDb().query("select id, slot_id, service_id, provider_id, name, email, phone, reason, status from appointments where id = $1", [id]);
  if (!rows.rows[0]) return null;
  const row = rows.rows[0];
  return {
    id: String(row.id),
    slotId: String(row.slot_id),
    serviceId: String(row.service_id),
    providerId: String(row.provider_id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    reason: String(row.reason),
    status: String(row.status)
  };
}

export async function rescheduleAppointment(id: string, newSlotId: string) {
  if (getStorageMode() === "memory") {
    const s = getStore();
    const appt = s.appointments.find((a) => a.id === id);
    if (!appt) return { error: "not_found" as const };
    const oldSlot = s.slots.find((x) => x.id === appt.slotId);
    const newSlot = s.slots.find((x) => x.id === newSlotId);
    if (!newSlot) return { error: "slot_not_found" as const };
    if (newSlot.status !== "available") return { error: "slot_unavailable" as const };
    if (oldSlot) oldSlot.status = "available";
    newSlot.status = "booked";
    appt.slotId = newSlot.id;
    appt.serviceId = newSlot.serviceId;
    appt.providerId = newSlot.providerId;
    appt.status = "rescheduled";
    log("appointment_rescheduled");
    return { appointment: appt };
  }
  const db = getDb();
  const apptRes = await db.query("select id, slot_id from appointments where id = $1", [id]);
  if (!apptRes.rows[0]) return { error: "not_found" as const };
  const newSlotRes = await db.query("select id, provider_id, service_id, status from availability_slots where id = $1", [newSlotId]);
  if (!newSlotRes.rows[0]) return { error: "slot_not_found" as const };
  if (String(newSlotRes.rows[0].status) !== "available") return { error: "slot_unavailable" as const };
  await db.query("update availability_slots set status = 'available' where id = $1", [apptRes.rows[0].slot_id]);
  await db.query("update availability_slots set status = 'booked' where id = $1", [newSlotId]);
  await db.query(
    "update appointments set slot_id = $1, service_id = $2, provider_id = $3, status = 'rescheduled', updated_at = now() where id = $4",
    [newSlotId, newSlotRes.rows[0].service_id, newSlotRes.rows[0].provider_id, id]
  );
  await db.query("insert into audit_events (id, action, entity_type, entity_id, created_at) values ($1,$2,$3,$4,now())", [
    `evt_${Date.now()}`,
    "appointment_rescheduled",
    "appointment",
    id
  ]);
  return { appointment: await getAppointment(id) };
}

export async function cancelAppointment(id: string) {
  if (getStorageMode() === "memory") {
    const s = getStore();
    const appt = s.appointments.find((a) => a.id === id);
    if (!appt) return { error: "not_found" as const };
    if (appt.status === "cancelled") return { error: "already_cancelled" as const };
    const slot = s.slots.find((x) => x.id === appt.slotId);
    if (slot) slot.status = "available";
    appt.status = "cancelled";
    log("appointment_cancelled");
    return { appointment: appt };
  }
  const db = getDb();
  const appt = await db.query("select id, slot_id, status from appointments where id = $1", [id]);
  if (!appt.rows[0]) return { error: "not_found" as const };
  if (String(appt.rows[0].status) === "cancelled") return { error: "already_cancelled" as const };
  await db.query("update availability_slots set status = 'available' where id = $1", [appt.rows[0].slot_id]);
  await db.query("update appointments set status = 'cancelled', updated_at = now() where id = $1", [id]);
  await db.query("insert into audit_events (id, action, entity_type, entity_id, created_at) values ($1,$2,$3,$4,now())", [
    `evt_${Date.now()}`,
    "appointment_cancelled",
    "appointment",
    id
  ]);
  return { appointment: await getAppointment(id) };
}

export async function resetClinicState(sessionId: string = "default") {
  if (getStorageMode() === "memory") {
    const s = getStore();
    s.appointments = [];
    s.auditEvents = [];
    s.slots = slots.map((row) => ({ ...row, status: "available" }));
    return;
  }
  await ensureSeedData();
  const db = getDb();
  if (sessionId === "*") {
    await db.query("delete from appointments");
    await db.query("update availability_slots set status = 'available'");
    await db.query("delete from audit_events");
  } else {
    const deleted = await db.query(
      "delete from appointments where benchmark_session_id = $1 returning slot_id",
      [sessionId]
    );
    for (const row of deleted.rows) {
      await db.query("update availability_slots set status = 'available' where id = $1", [row.slot_id]);
    }
  }
}

export async function verifyClinic(expect: { service?: string; afterTime?: string; status?: string }, sessionId: string = "default") {
  const checks: Array<{ name: string; passed: boolean; actual?: unknown; expected?: unknown }> = [];
  const allAppointments = await listAppointments(sessionId);
  const latest = allAppointments[0] ?? null;
  checks.push({ name: "appointment_exists", passed: Boolean(latest) });
  if (!latest) return { passed: false, checks };
  const serviceName =
    (await listServices()).find((s) => s.id === latest.serviceId)?.name ?? null;
  if (expect.service) checks.push({ name: "service_matches", passed: serviceName === expect.service, actual: serviceName, expected: expect.service });
  if (expect.status) checks.push({ name: "status_matches", passed: latest.status === expect.status, actual: latest.status, expected: expect.status });
  if (expect.afterTime) {
    const availability = await listAvailability({});
    const matchingSlot = availability.find((s) => s.id === latest.slotId) ?? slots.find((s) => s.id === latest.slotId);
    if (matchingSlot) {
      const hhmm = matchingSlot.startTime.slice(11, 16);
      checks.push({ name: "time_after", passed: hhmm >= expect.afterTime, actual: hhmm, expected: expect.afterTime });
    }
  }
  return { passed: checks.every((c) => c.passed), checks };
}
