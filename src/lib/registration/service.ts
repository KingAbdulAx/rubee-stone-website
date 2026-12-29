import "server-only";
import crypto from "node:crypto";
import { and, eq, gt, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { auditLog, payments, registrations, type Registration, type RegistrationState } from "@/lib/db/schema";
import { balanceDueEnds } from "@/content/pricing";
import { retreat } from "@/content/retreat";
import { registrationMode } from "@/lib/payments/config";
import type { RegistrationData } from "./validation";

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // no 0/O, 1/I/L

export function newReference() {
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (const b of bytes) code += ALPHABET[b % ALPHABET.length];
  return `BTSD-${code}`;
}

export function normaliseReference(input: string) {
  const s = input.trim().toUpperCase().replace(/\s+/g, "");
  return /^BTSD-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/.test(s) ? s : null;
}

function capacity() {
  const fromEnv = Number(process.env.RETREAT_CAPACITY);
  return Number.isInteger(fromEnv) && fromEnv > 0 ? fromEnv : retreat.capacity;
}

export function paymentWindowDays() {
  const n = Number(process.env.PAYMENT_WINDOW_DAYS);
  return Number.isFinite(n) && n > 0 ? n : 7;
}

/** When a held place must be paid for: the payment window, but never later than the date all payments are due. */
export function newPaymentDeadline(now = new Date()) {
  const end = new Date(now.getTime() + paymentWindowDays() * 24 * 60 * 60 * 1000);
  return now < balanceDueEnds && end > balanceDueEnds ? balanceDueEnds : end;
}

/**
 * Places are held by confirmed and pending registrations. A pending place is released only when
 * expireOverduePayments() marks it failed, so the count never drops below what has been promised.
 * Each registration holds `party_size` places.
 */
export function placesRemaining() {
  const db = getDb();
  const row = db
    .select({ taken: sql<number>`coalesce(sum(${registrations.partySize}), 0)` })
    .from(registrations)
    .where(inArray(registrations.state, ["confirmed", "pending_payment"]))
    .get();
  return Math.max(0, capacity() - Number(row?.taken ?? 0));
}

/** Creates a registration. In interest mode it is `received`; in payments mode it holds places or joins the waitlist. */
export function createRegistration(data: RegistrationData): Registration {
  const db = getDb();
  expireOverduePayments();
  return db.transaction((tx) => {
    let state: RegistrationState = "received";
    let paymentDeadline: Date | null = null;

    if (registrationMode() === "payments") {
      if (placesRemaining() >= data.partySize) {
        state = "pending_payment";
        paymentDeadline = newPaymentDeadline();
      } else {
        state = "waitlisted";
      }
    }

    let reference = newReference();
    for (let i = 0; i < 5; i++) {
      const clash = tx.select({ id: registrations.id }).from(registrations).where(eq(registrations.reference, reference)).get();
      if (!clash) break;
      reference = newReference();
    }

    const hasNeeds = Boolean(data.accessibilityNeeds || data.dietaryNeeds);
    const row = tx
      .insert(registrations)
      .values({
        reference,
        state,
        fullName: data.fullName,
        phone: data.phone,
        email: data.email.toLowerCase(),
        city: data.city ?? null,
        umrahExperience: data.umrahExperience,
        partySize: data.partySize,
        companions: data.partySize > 1 ? (data.companions ?? null) : null,
        roomingPreference: data.roomingPreference ?? null,
        emergencyName: data.emergencyName ?? null,
        emergencyRelationship: data.emergencyRelationship ?? null,
        emergencyPhone: data.emergencyPhone ?? null,
        // Sensitive fields are only stored with consent.
        accessibilityNeeds: hasNeeds && data.healthConsent ? (data.accessibilityNeeds ?? null) : null,
        dietaryNeeds: hasNeeds && data.healthConsent ? (data.dietaryNeeds ?? null) : null,
        healthConsent: hasNeeds && data.healthConsent,
        consentInterest: data.consentInterest,
        consentTerms: data.consentTerms,
        consentPrivacy: data.consentPrivacy,
        consentUpdates: data.consentUpdates,
        paymentDeadline,
      })
      .returning()
      .get();

    tx.insert(auditLog)
      .values({ registrationId: row.id, actor: "registrant", action: "registered", detail: `state=${state}` })
      .run();

    return row;
  });
}

export function getRegistrationByReference(reference: string): Registration | undefined {
  return getDb().select().from(registrations).where(eq(registrations.reference, reference)).get();
}

/**
 * Marks pending registrations past their deadline as failed, releasing their places.
 * A registration with a transfer waiting to be checked is left alone: the team decides.
 */
export function expireOverduePayments(now = new Date()) {
  const db = getDb();
  const overdue = db
    .select({ id: registrations.id })
    .from(registrations)
    .where(
      and(
        eq(registrations.state, "pending_payment"),
        gt(sql`${now.getTime()}`, registrations.paymentDeadline),
        sql`not exists (select 1 from ${payments} where ${payments.registrationId} = ${registrations.id} and ${payments.status} = 'claimed')`,
      ),
    )
    .all();
  if (!overdue.length) return [];
  const ids = overdue.map((r) => r.id);
  db.update(registrations)
    .set({ state: "failed", updatedAt: now })
    .where(inArray(registrations.id, ids))
    .run();
  for (const id of ids) {
    db.insert(auditLog).values({ registrationId: id, actor: "system", action: "payment_deadline_passed" }).run();
  }
  return ids;
}
