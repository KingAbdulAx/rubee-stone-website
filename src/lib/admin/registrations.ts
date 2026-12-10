import "server-only";
import { and, asc, desc, eq, like, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { auditLog, registrations, registrationStates, type Registration, type RegistrationState } from "@/lib/db/schema";
import { expireOverduePayments, paymentWindowDays, placesRemaining } from "@/lib/registration/service";

export const stateLabels: Record<RegistrationState, string> = {
  received: "Interest received",
  pending_payment: "Awaiting payment",
  confirmed: "Confirmed",
  failed: "Payment failed",
  unmatched: "Unmatched payment",
  waitlisted: "Waitlisted",
  cancelled: "Cancelled",
};

/** Which states an admin may move a registration to from each state. */
export const allowedMoves: Record<RegistrationState, RegistrationState[]> = {
  received: ["pending_payment", "confirmed", "waitlisted", "cancelled"],
  pending_payment: ["confirmed", "failed", "waitlisted", "cancelled"],
  confirmed: ["cancelled"],
  failed: ["pending_payment", "waitlisted", "cancelled"],
  unmatched: ["cancelled"],
  waitlisted: ["pending_payment", "confirmed", "cancelled"],
  cancelled: ["received"],
};

/** States that hold places (pending only while inside its deadline). */
const holdsPlaces = (r: Pick<Registration, "state" | "paymentDeadline">, now: Date) =>
  r.state === "confirmed" || (r.state === "pending_payment" && !!r.paymentDeadline && r.paymentDeadline > now);

export function isRegistrationState(v: unknown): v is RegistrationState {
  return typeof v === "string" && (registrationStates as readonly string[]).includes(v);
}

export function dashboardSummary() {
  expireOverduePayments();
  const rows = getDb()
    .select({
      state: registrations.state,
      count: sql<number>`count(*)`,
      people: sql<number>`coalesce(sum(${registrations.partySize}), 0)`,
    })
    .from(registrations)
    .groupBy(registrations.state)
    .all();
  const byState = Object.fromEntries(registrationStates.map((s) => [s, { count: 0, people: 0 }])) as Record<
    RegistrationState,
    { count: number; people: number }
  >;
  for (const r of rows) byState[r.state] = { count: Number(r.count), people: Number(r.people) };
  const total = rows.reduce((n, r) => n + Number(r.count), 0);
  return { byState, total, placesRemaining: placesRemaining() };
}

export type ListFilter = { state?: RegistrationState; q?: string };

function filterWhere({ state, q }: ListFilter) {
  const conditions: SQL[] = [];
  if (state) conditions.push(eq(registrations.state, state));
  const term = q?.trim();
  if (term) {
    const pattern = `%${term.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    const digits = term.replace(/\D/g, "");
    const parts = [
      sql`${registrations.fullName} like ${pattern} escape '\\'`,
      sql`${registrations.email} like ${pattern.toLowerCase()} escape '\\'`,
      sql`${registrations.reference} like ${pattern.toUpperCase()} escape '\\'`,
    ];
    // Match phone numbers on their digits, so 0812 098 1685 finds 08120981685.
    if (digits.length >= 4) {
      parts.push(
        like(sql`replace(replace(replace(replace(${registrations.phone}, ' ', ''), '-', ''), '(', ''), ')', '')`, `%${digits}%`),
      );
    }
    conditions.push(or(...parts)!);
  }
  return conditions.length ? and(...conditions) : undefined;
}

export const LIST_LIMIT = 200;

export function listRegistrations(filter: ListFilter) {
  const db = getDb();
  const where = filterWhere(filter);
  const rows = db
    .select({
      id: registrations.id,
      reference: registrations.reference,
      state: registrations.state,
      fullName: registrations.fullName,
      phone: registrations.phone,
      email: registrations.email,
      partySize: registrations.partySize,
      paymentDeadline: registrations.paymentDeadline,
      createdAt: registrations.createdAt,
    })
    .from(registrations)
    .where(where)
    .orderBy(desc(registrations.createdAt), desc(registrations.id))
    .limit(LIST_LIMIT)
    .all();
  const count = Number(db.select({ n: sql<number>`count(*)` }).from(registrations).where(where).get()?.n ?? 0);
  return { rows, count };
}

export function getRegistrationDetail(reference: string) {
  const db = getDb();
  const registration = db.select().from(registrations).where(eq(registrations.reference, reference)).get();
  if (!registration) return null;
  const history = db
    .select()
    .from(auditLog)
    .where(eq(auditLog.registrationId, registration.id))
    .orderBy(asc(auditLog.createdAt), asc(auditLog.id))
    .all();
  return { registration, history };
}

export type StateChangeResult = { ok: true } | { ok: false; error: string };

export function changeState(
  reference: string,
  to: RegistrationState,
  actor: string,
  opts: { note?: string; allowOverCapacity?: boolean },
): StateChangeResult {
  const db = getDb();
  return db.transaction((tx) => {
    const r = tx.select().from(registrations).where(eq(registrations.reference, reference)).get();
    if (!r) return { ok: false, error: "Registration not found." };
    if (!allowedMoves[r.state].includes(to)) {
      return { ok: false, error: `Can't move from ${stateLabels[r.state]} to ${stateLabels[to]}.` };
    }

    const now = new Date();
    const willHold = to === "confirmed" || to === "pending_payment";
    if (willHold && !holdsPlaces(r, now) && !opts.allowOverCapacity) {
      const left = placesRemaining(now);
      if (left < r.partySize) {
        return {
          ok: false,
          error: `Only ${left} place${left === 1 ? "" : "s"} left and this booking needs ${r.partySize}. Tick “Allow over capacity” to go ahead anyway.`,
        };
      }
    }

    const paymentDeadline =
      to === "pending_payment" ? new Date(now.getTime() + paymentWindowDays() * 24 * 60 * 60 * 1000) : r.paymentDeadline;

    tx.update(registrations).set({ state: to, paymentDeadline, updatedAt: now }).where(eq(registrations.id, r.id)).run();
    const detail = [`${r.state} → ${to}`, opts.allowOverCapacity && willHold ? "over capacity allowed" : null, opts.note || null]
      .filter(Boolean)
      .join(" · ");
    tx.insert(auditLog).values({ registrationId: r.id, actor, action: "state_changed", detail }).run();
    return { ok: true };
  });
}

export function addNote(reference: string, actor: string, note: string): StateChangeResult {
  const db = getDb();
  const r = db.select({ id: registrations.id }).from(registrations).where(eq(registrations.reference, reference)).get();
  if (!r) return { ok: false, error: "Registration not found." };
  db.insert(auditLog).values({ registrationId: r.id, actor, action: "note", detail: note }).run();
  return { ok: true };
}

/** Admin activity that isn't about one registration (sign-ins, exports). */
export function logAdminEvent(actor: string, action: string, detail?: string) {
  getDb().insert(auditLog).values({ registrationId: null, actor, action, detail: detail ?? null }).run();
}

export function exportRows(filter: ListFilter) {
  return getDb()
    .select()
    .from(registrations)
    .where(filterWhere(filter))
    .orderBy(asc(registrations.createdAt), asc(registrations.id))
    .all();
}
