"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { adminUsers } from "@/lib/db/schema";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getDummyHash, verifyPassword } from "@/lib/admin/password";
import { endSession, readSession, startSession } from "@/lib/admin/session";
import { addNote, changeState, isRegistrationState, logAdminEvent } from "@/lib/admin/registrations";
import { getRegistrationByReference, normaliseReference } from "@/lib/registration/service";
import { notifyPaymentRecorded } from "@/lib/payments/notify";
import { amountsFor, matchPayment, recordTransfer, reviewClaim, type AdminPaymentResult } from "@/lib/payments/service";
import { paymentsOpen } from "@/lib/payments/config";
import { sendPaymentRequest } from "@/lib/registration/emails";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type FormState = { error?: string; ok?: string; values?: Record<string, string> } | undefined;

/** What was typed, so a form that is refused keeps it (React resets forms after an action). */
function echo(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [k, v] of formData) if (typeof v === "string" && !k.startsWith("$")) values[k] = v.slice(0, 2000);
  return values;
}

const loginSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(200),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email and password." };
  const email = parsed.data.email.trim().toLowerCase();

  const ip = clientIp(await headers());
  if (!rateLimit(`login-ip:${ip}`, 10, 15 * 60_000) || !rateLimit(`login-email:${email}`, 5, 15 * 60_000)) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const user = getDb().select().from(adminUsers).where(eq(adminUsers.email, email)).get();
  // Always check a hash, so an unknown email takes as long as a wrong password.
  const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid || !user.active) {
    logAdminEvent(email, "login_failed", `ip=${ip}`);
    return { error: "That email and password don't match an active account." };
  }

  await startSession(user.id);
  logAdminEvent(user.email, "login", `ip=${ip}`);
  redirect("/admin");
}

export async function logout() {
  const admin = await readSession();
  await endSession();
  if (admin) logAdminEvent(admin.email, "logout");
  redirect("/admin/login");
}

const stateSchema = z.object({
  reference: z.string(),
  to: z.string().refine(isRegistrationState),
  note: z.string().trim().max(1000).optional(),
  allowOverCapacity: z.literal("on").optional(),
});

export async function updateState(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getCurrentAdmin();
  if (admin.role !== "admin") return { error: "Your account can view registrations but not change them." };
  const parsed = stateSchema.safeParse({
    reference: formData.get("reference"),
    to: formData.get("to"),
    note: formData.get("note") || undefined,
    allowOverCapacity: formData.get("allowOverCapacity") || undefined,
  });
  const reference = parsed.success ? normaliseReference(parsed.data.reference) : null;
  if (!parsed.success || !reference || !isRegistrationState(parsed.data.to)) return { error: "Choose a new state." };

  const result = changeState(reference, parsed.data.to, admin.email, {
    note: parsed.data.note,
    allowOverCapacity: parsed.data.allowOverCapacity === "on",
  });
  if (!result.ok) return { error: result.error };
  if (parsed.data.to === "pending_payment" && paymentsOpen()) {
    const r = getRegistrationByReference(reference);
    const a = r ? amountsFor(r) : null;
    if (r && a && a.paidKobo < a.confirmKobo) {
      after(() => sendPaymentRequest(r, a));
      refresh();
      return { ok: "State updated. We’ve emailed the payment details." };
    }
  }
  refresh();
  return { ok: "State updated." };
}

const noteSchema = z.object({ reference: z.string(), note: z.string().trim().min(1).max(2000) });

export async function saveNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getCurrentAdmin();
  if (admin.role !== "admin") return { error: "Your account can view registrations but not add notes." };
  const parsed = noteSchema.safeParse({ reference: formData.get("reference"), note: formData.get("note") });
  const reference = parsed.success ? normaliseReference(parsed.data.reference) : null;
  if (!parsed.success || !reference) return { error: "Write a note first." };
  const result = addNote(reference, admin.email, parsed.data.note);
  if (!result.ok) return { error: result.error };
  refresh();
  return { ok: "Note added." };
}

/* ---------- Payments ---------- */

const nairaToKobo = z
  .string()
  .transform((s) => Number(s.replace(/[,\s₦]/g, "")))
  .pipe(z.number().positive().max(100_000_000))
  .transform((n) => Math.round(n * 100));

function afterPayment(result: AdminPaymentResult, okMessage: string, formData: FormData): FormState {
  if (!result.ok) return { error: result.error, values: echo(formData) };
  const { registration, payment, settle } = result;
  if (registration && payment.status === "success") {
    after(() => notifyPaymentRecorded(registration, payment, settle));
  }
  refresh();
  if (settle?.attention) return { error: `${okMessage} ${settle.attention}` };
  return { ok: settle?.confirmedNow ? `${okMessage} The place is now confirmed.` : okMessage };
}

const reviewSchema = z.object({
  paymentId: z.coerce.number().int().positive(),
  decision: z.enum(["confirm", "reject"]),
  amount: nairaToKobo.optional(),
  paidOn: z.iso.date().optional(),
  note: z.string().trim().max(500).optional(),
});

/** Confirm or reject a transfer the registrant said they made. */
export async function reviewTransfer(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getCurrentAdmin();
  if (admin.role !== "admin") return { error: "Your account can view payments but not change them." };
  const parsed = reviewSchema.safeParse({
    paymentId: formData.get("paymentId"),
    decision: formData.get("decision"),
    amount: formData.get("amount") || undefined,
    paidOn: formData.get("paidOn") || undefined,
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return { error: "Check the amount and date, then try again.", values: echo(formData) };
  const result = reviewClaim(parsed.data.paymentId, parsed.data.decision, admin.email, {
    amountKobo: parsed.data.amount,
    paidAt: parsed.data.paidOn ? new Date(`${parsed.data.paidOn}T12:00:00+01:00`) : undefined,
    note: parsed.data.note,
  });
  if (result.ok && parsed.data.decision === "reject") {
    refresh();
    return { ok: "Marked as not received." };
  }
  return afterPayment(result, "Transfer confirmed.", formData);
}

const recordSchema = z.object({
  reference: z.string().trim().max(40).optional(),
  amount: nairaToKobo,
  payerName: z.string().trim().min(2).max(120),
  paidOn: z.iso.date(),
  narration: z.string().trim().max(300).optional(),
});

/** Record a transfer seen on the bank statement, with or without a registration. */
export async function recordTransferAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getCurrentAdmin();
  if (admin.role !== "admin") return { error: "Your account can view payments but not record them." };
  const parsed = recordSchema.safeParse({
    reference: formData.get("reference") || undefined,
    amount: formData.get("amount"),
    payerName: formData.get("payerName"),
    paidOn: formData.get("paidOn"),
    narration: formData.get("narration") || undefined,
  });
  if (!parsed.success) return { error: "Fill in the amount, the payer’s name and the date.", values: echo(formData) };

  let registrationId: number | null = null;
  if (parsed.data.reference) {
    const reference = normaliseReference(parsed.data.reference);
    const r = reference ? getRegistrationByReference(reference) : undefined;
    if (!r) return { error: "No registration has that reference. Leave it blank to record the transfer as unmatched.", values: echo(formData) };
    registrationId = r.id;
  }
  const result = recordTransfer(
    {
      registrationId,
      amountKobo: parsed.data.amount,
      payerName: parsed.data.payerName,
      paidAt: new Date(`${parsed.data.paidOn}T12:00:00+01:00`),
      narration: parsed.data.narration,
    },
    admin.email,
  );
  return afterPayment(result, registrationId ? "Transfer recorded." : "Transfer recorded as unmatched.", formData);
}

const matchSchema = z.object({ paymentId: z.coerce.number().int().positive(), reference: z.string().trim().min(1).max(40) });

/** Tie an unmatched payment to a registration. */
export async function matchPaymentAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getCurrentAdmin();
  if (admin.role !== "admin") return { error: "Your account can view payments but not match them." };
  const parsed = matchSchema.safeParse({ paymentId: formData.get("paymentId"), reference: formData.get("reference") });
  const reference = parsed.success ? normaliseReference(parsed.data.reference) : null;
  const r = reference ? getRegistrationByReference(reference) : undefined;
  if (!parsed.success || !r) return { error: "Enter a registration reference that exists, e.g. BTSD-7K4Q2M.", values: echo(formData) };
  return afterPayment(matchPayment(parsed.data.paymentId, r.id, admin.email), `Matched to ${r.reference}.`, formData);
}
