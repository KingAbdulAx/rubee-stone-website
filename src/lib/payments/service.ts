import "server-only";
import crypto from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { auditLog, payments, registrations, type Payment, type Registration } from "@/lib/db/schema";
import { placesRemaining } from "@/lib/registration/service";
import { paystackApiBase, paystackSecret, pricing, siteUrl } from "./config";

type Tx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];

/* ---------- Amounts ---------- */

export type Amounts = {
  dueKobo: number; // full price for the whole party
  depositKobo: number | null; // deposit for the whole party, if a deposit is set
  confirmKobo: number; // what must be paid for the place to be confirmed
  paidKobo: number;
  balanceKobo: number;
};

export function paidKobo(registrationId: number, db: Tx | ReturnType<typeof getDb> = getDb()) {
  const row = db
    .select({ n: sql<number>`coalesce(sum(${payments.amountKobo}), 0)` })
    .from(payments)
    .where(and(eq(payments.registrationId, registrationId), eq(payments.status, "success")))
    .get();
  return Number(row?.n ?? 0);
}

export function amountsFor(r: Pick<Registration, "id" | "partySize">, db?: Tx): Amounts | null {
  const { price, deposit } = pricing();
  if (!price) return null;
  const dueKobo = price * 100 * r.partySize;
  const depositKobo = deposit ? deposit * 100 * r.partySize : null;
  const paid = paidKobo(r.id, db);
  return {
    dueKobo,
    depositKobo,
    confirmKobo: depositKobo ?? dueKobo,
    paidKobo: paid,
    balanceKobo: Math.max(0, dueKobo - paid),
  };
}

export type PayOption = { key: "deposit" | "full" | "balance"; label: string; amountKobo: number };

/** What the registrant can pay right now from the status page. */
export function payOptions(r: Registration): PayOption[] {
  if (!["pending_payment", "confirmed"].includes(r.state)) return [];
  const a = amountsFor(r);
  if (!a || a.balanceKobo <= 0) return [];
  if (a.paidKobo === 0 && a.depositKobo) {
    return [
      { key: "deposit", label: "Pay the deposit", amountKobo: a.depositKobo },
      { key: "full", label: "Pay in full", amountKobo: a.dueKobo },
    ];
  }
  return [{ key: a.paidKobo ? "balance" : "full", label: a.paidKobo ? "Pay the balance" : "Pay in full", amountKobo: a.balanceKobo }];
}

export function paymentsFor(registrationId: number) {
  return getDb()
    .select()
    .from(payments)
    .where(eq(payments.registrationId, registrationId))
    .orderBy(desc(payments.createdAt), desc(payments.id))
    .all();
}

/* ---------- Settling: confirm the place once enough is paid ---------- */

export type SettleResult = {
  confirmedNow: boolean;
  /** Set when money arrived but the team must decide (no place left, cancelled, wrong currency). */
  attention: string | null;
};

function settle(tx: Tx, registrationId: number, actor: string): SettleResult {
  const r = tx.select().from(registrations).where(eq(registrations.id, registrationId)).get();
  if (!r) return { confirmedNow: false, attention: "Registration not found." };
  const a = amountsFor(r, tx);
  if (!a) return { confirmedNow: false, attention: "Payment received but no package price is set." };
  if (r.state === "confirmed") return { confirmedNow: false, attention: null };
  if (r.state === "cancelled") return { confirmedNow: false, attention: "Payment received for a cancelled registration." };
  if (a.paidKobo < a.confirmKobo) return { confirmedNow: false, attention: null };

  // A pending registration already holds its places. Anyone else needs places to be free.
  if (r.state !== "pending_payment" && placesRemaining() < r.partySize) {
    tx.insert(auditLog)
      .values({ registrationId, actor: "system", action: "paid_without_place", detail: `paid ${a.paidKobo / 100} NGN` })
      .run();
    return {
      confirmedNow: false,
      attention: "Paid, but there are no places left. Decide whether to confirm over capacity or refund.",
    };
  }
  tx.update(registrations).set({ state: "confirmed", updatedAt: new Date() }).where(eq(registrations.id, registrationId)).run();
  tx.insert(auditLog)
    .values({ registrationId, actor, action: "state_changed", detail: `${r.state} → confirmed · payment received` })
    .run();
  return { confirmedNow: true, attention: null };
}

/* ---------- Paystack ---------- */

function newPaystackReference(reference: string) {
  return `${reference}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

async function paystack(path: string, init?: RequestInit) {
  const secret = paystackSecret();
  if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not set.");
  const res = await fetch(`${paystackApiBase()}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = await res.json().catch(() => null);
  return { ok: res.ok && body?.status === true, body };
}

/** Starts a Paystack checkout and returns the page to send the registrant to. */
export async function startPaystackCheckout(r: Registration, amountKobo: number) {
  const providerReference = newPaystackReference(r.reference);
  const db = getDb();
  db.insert(payments)
    .values({ registrationId: r.id, method: "paystack", status: "initialized", amountKobo, providerReference })
    .run();

  const { ok, body } = await paystack("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: r.email,
      amount: amountKobo,
      currency: "NGN",
      reference: providerReference,
      callback_url: `${siteUrl()}/beyond-the-sacred-days/register/${r.reference}/paystack`,
      metadata: {
        registration_reference: r.reference,
        custom_fields: [{ display_name: "Registration", variable_name: "registration_reference", value: r.reference }],
      },
    }),
  });
  if (!ok || !body?.data?.authorization_url) {
    db.update(payments).set({ status: "failed", raw: JSON.stringify(body), updatedAt: new Date() }).where(eq(payments.providerReference, providerReference)).run();
    console.error("[paystack] initialize failed", body?.message);
    return null;
  }
  return String(body.data.authorization_url);
}

export type PaystackOutcome =
  | { kind: "success"; registration: Registration; payment: Payment; settle: SettleResult; firstTime: boolean }
  | { kind: "unmatched"; payment: Payment; firstTime: boolean } // paid, but not tied to a registration
  | { kind: "not_paid"; status: string }
  | { kind: "unverified" }; // Paystack's API didn't give an answer

/**
 * Asks Paystack for the transaction's real status and records it. Called from the webhook and
 * when the registrant returns from checkout; safe to call any number of times.
 */
export async function verifyAndRecordPaystack(providerReference: string): Promise<PaystackOutcome> {
  if (!/^[A-Za-z0-9._=-]{1,100}$/.test(providerReference)) return { kind: "not_paid", status: "invalid" };
  const { ok, body } = await paystack(`/transaction/verify/${encodeURIComponent(providerReference)}`);
  if (!ok || !body?.data) return { kind: "unverified" };
  const d = body.data;
  const status = String(d.status);
  const db = getDb();

  if (status !== "success") {
    if (status === "failed") {
      db.update(payments)
        .set({ status: "failed", updatedAt: new Date() })
        .where(and(eq(payments.providerReference, providerReference), eq(payments.status, "initialized")))
        .run();
    }
    return { kind: "not_paid", status };
  }

  const raw = JSON.stringify({
    id: d.id,
    reference: d.reference,
    status: d.status,
    amount: d.amount,
    currency: d.currency,
    paid_at: d.paid_at,
    channel: d.channel,
    customer: d.customer?.email,
    metadata: d.metadata,
  });

  return db.transaction((tx) => {
    let p = tx.select().from(payments).where(eq(payments.providerReference, providerReference)).get();
    const regRef: string | undefined = d.metadata?.registration_reference;
    if (!p) {
      // Not started from this site (or the row is missing): attach by the reference in the metadata.
      const r = regRef ? tx.select().from(registrations).where(eq(registrations.reference, regRef)).get() : undefined;
      p = tx
        .insert(payments)
        .values({
          registrationId: r?.id ?? null,
          method: "paystack",
          status: "initialized",
          amountKobo: Number(d.amount),
          providerReference,
        })
        .returning()
        .get();
    }
    // "unmatched" was already recorded (and the team told); "success" already counted.
    const firstTime = p.status !== "success" && p.status !== "unmatched";
    if (firstTime) {
      const wrongCurrency = d.currency !== "NGN";
      p = tx
        .update(payments)
        .set({
          status: p.registrationId && !wrongCurrency ? "success" : "unmatched",
          amountKobo: Number(d.amount),
          currency: String(d.currency),
          paidAt: d.paid_at ? new Date(d.paid_at) : new Date(),
          payerName: [d.customer?.first_name, d.customer?.last_name].filter(Boolean).join(" ") || null,
          raw,
          recordedBy: "paystack",
          updatedAt: new Date(),
        })
        .where(eq(payments.id, p.id))
        .returning()
        .get();
      if (p.registrationId) {
        tx.insert(auditLog)
          .values({
            registrationId: p.registrationId,
            actor: "paystack",
            action: "payment_received",
            detail: `${Number(d.amount) / 100} ${d.currency} · ${providerReference}`,
          })
          .run();
      }
    }
    if (!p.registrationId || p.status !== "success") return { kind: "unmatched", payment: p, firstTime } as const;
    const result = firstTime ? settle(tx, p.registrationId, "paystack") : { confirmedNow: false, attention: null };
    const registration = tx.select().from(registrations).where(eq(registrations.id, p.registrationId)).get()!;
    return { kind: "success", registration, payment: p, settle: result, firstTime } as const;
  });
}

/** Checks the `x-paystack-signature` header: HMAC-SHA512 of the raw body with the secret key. */
export function validPaystackSignature(rawBody: string, signature: string | null) {
  const secret = paystackSecret();
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ---------- Bank transfers ---------- */

/** The registrant says they've made a transfer. The team checks it against the bank statement. */
export function claimTransfer(r: Registration, data: { amountKobo: number; payerName: string; paidAt: Date; note?: string }) {
  const db = getDb();
  return db.transaction((tx) => {
    const p = tx
      .insert(payments)
      .values({
        registrationId: r.id,
        method: "transfer",
        status: "claimed",
        amountKobo: data.amountKobo,
        payerName: data.payerName,
        paidAt: data.paidAt,
        narration: data.note ?? null,
        recordedBy: "registrant",
      })
      .returning()
      .get();
    tx.insert(auditLog)
      .values({ registrationId: r.id, actor: "registrant", action: "transfer_claimed", detail: `${data.amountKobo / 100} NGN from ${data.payerName}` })
      .run();
    return p;
  });
}

export function pendingClaim(registrationId: number) {
  return getDb()
    .select()
    .from(payments)
    .where(and(eq(payments.registrationId, registrationId), eq(payments.status, "claimed")))
    .get();
}

export type AdminPaymentResult =
  | { ok: true; registration: Registration | null; payment: Payment; settle: SettleResult | null }
  | { ok: false; error: string };

/** Team confirms a claimed transfer arrived (optionally correcting the amount) or rejects it. */
export function reviewClaim(paymentId: number, decision: "confirm" | "reject", actor: string, opts: { amountKobo?: number; note?: string }): AdminPaymentResult {
  const db = getDb();
  return db.transaction((tx) => {
    const p = tx.select().from(payments).where(eq(payments.id, paymentId)).get();
    if (!p || p.status !== "claimed" || !p.registrationId) return { ok: false, error: "That transfer is no longer waiting to be checked." };
    const updated = tx
      .update(payments)
      .set({
        status: decision === "confirm" ? "success" : "rejected",
        amountKobo: decision === "confirm" && opts.amountKobo ? opts.amountKobo : p.amountKobo,
        narration: opts.note ? [p.narration, opts.note].filter(Boolean).join(" · ") : p.narration,
        recordedBy: actor,
        updatedAt: new Date(),
      })
      .where(eq(payments.id, p.id))
      .returning()
      .get();
    tx.insert(auditLog)
      .values({
        registrationId: p.registrationId,
        actor,
        action: decision === "confirm" ? "payment_received" : "transfer_rejected",
        detail: [`${updated.amountKobo / 100} NGN by transfer`, opts.note].filter(Boolean).join(" · "),
      })
      .run();
    const result = decision === "confirm" ? settle(tx, p.registrationId, actor) : null;
    const registration = tx.select().from(registrations).where(eq(registrations.id, p.registrationId)).get() ?? null;
    return { ok: true, registration, payment: updated, settle: result };
  });
}

/**
 * Team records a transfer seen on the bank statement. With a registration it counts straight away;
 * without one it is kept as unmatched until it is matched.
 */
export function recordTransfer(
  data: { registrationId: number | null; amountKobo: number; payerName: string; paidAt: Date; narration?: string },
  actor: string,
): AdminPaymentResult {
  const db = getDb();
  return db.transaction((tx) => {
    const p = tx
      .insert(payments)
      .values({
        registrationId: data.registrationId,
        method: "transfer",
        status: data.registrationId ? "success" : "unmatched",
        amountKobo: data.amountKobo,
        payerName: data.payerName,
        paidAt: data.paidAt,
        narration: data.narration ?? null,
        recordedBy: actor,
      })
      .returning()
      .get();
    if (!data.registrationId) {
      tx.insert(auditLog).values({ registrationId: null, actor, action: "transfer_unmatched", detail: `${data.amountKobo / 100} NGN from ${data.payerName}` }).run();
      return { ok: true, registration: null, payment: p, settle: null };
    }
    tx.insert(auditLog)
      .values({ registrationId: data.registrationId, actor, action: "payment_received", detail: `${data.amountKobo / 100} NGN by transfer from ${data.payerName}` })
      .run();
    const result = settle(tx, data.registrationId, actor);
    const registration = tx.select().from(registrations).where(eq(registrations.id, data.registrationId)).get() ?? null;
    return { ok: true, registration, payment: p, settle: result };
  });
}

/** Ties an unmatched payment to a registration. */
export function matchPayment(paymentId: number, registrationId: number, actor: string): AdminPaymentResult {
  const db = getDb();
  return db.transaction((tx) => {
    const p = tx.select().from(payments).where(eq(payments.id, paymentId)).get();
    if (!p || p.status !== "unmatched") return { ok: false, error: "That payment is no longer unmatched." };
    if (p.currency !== "NGN") return { ok: false, error: "This payment isn't in naira. Handle it by hand." };
    const updated = tx
      .update(payments)
      .set({ registrationId, status: "success", recordedBy: actor, updatedAt: new Date() })
      .where(eq(payments.id, p.id))
      .returning()
      .get();
    tx.insert(auditLog)
      .values({ registrationId, actor, action: "payment_received", detail: `${p.amountKobo / 100} NGN matched (${p.method}${p.payerName ? `, ${p.payerName}` : ""})` })
      .run();
    const result = settle(tx, registrationId, actor);
    const registration = tx.select().from(registrations).where(eq(registrations.id, registrationId)).get() ?? null;
    return { ok: true, registration, payment: updated, settle: result };
  });
}

export function unmatchedPayments() {
  return getDb().select().from(payments).where(eq(payments.status, "unmatched")).orderBy(desc(payments.createdAt)).all();
}

export function claimsToCheck() {
  return getDb()
    .select({ payment: payments, reference: registrations.reference, fullName: registrations.fullName })
    .from(payments)
    .innerJoin(registrations, eq(payments.registrationId, registrations.id))
    .where(eq(payments.status, "claimed"))
    .orderBy(payments.createdAt)
    .all();
}

export function recentPayments(limit = 50) {
  return getDb()
    .select({ payment: payments, reference: registrations.reference, fullName: registrations.fullName })
    .from(payments)
    .leftJoin(registrations, eq(payments.registrationId, registrations.id))
    .where(sql`${payments.status} in ('success', 'rejected', 'failed')`)
    .orderBy(desc(payments.updatedAt), desc(payments.id))
    .limit(limit)
    .all();
}
