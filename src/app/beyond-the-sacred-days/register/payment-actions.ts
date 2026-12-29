"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { formatNaira, paymentsOpen, paystackSecret } from "@/lib/payments/config";
import { amountsFor, claimTransfer, instalmentFor, payOptions, pendingClaim, startPaystackCheckout } from "@/lib/payments/service";
import { expireOverduePayments, getRegistrationByReference, normaliseReference } from "@/lib/registration/service";
import { sendTeamPaymentNotice } from "@/lib/registration/emails";

export type PayFormState = { error?: string; ok?: string; values?: Record<string, string> } | undefined;

/** What was typed, so a form that is refused keeps it (React resets forms after an action). */
function echo(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [k, v] of formData) if (typeof v === "string" && !k.startsWith("$")) values[k] = v.slice(0, 500);
  return values;
}

async function loadPayable(rawReference: unknown) {
  const reference = normaliseReference(String(rawReference ?? ""));
  if (!reference) return null;
  expireOverduePayments();
  return getRegistrationByReference(reference) ?? null;
}

/** Starts a Paystack checkout for the chosen amount and sends the payer to Paystack. */
export async function startCardPayment(_prev: PayFormState, formData: FormData): Promise<PayFormState> {
  const ip = clientIp(await headers());
  if (!rateLimit(`pay:${ip}`, 10, 10 * 60_000)) return { error: "Too many attempts. Please wait a few minutes and try again." };

  const r = await loadPayable(formData.get("reference"));
  if (!r) return { error: "We couldn’t find that registration." };
  if (!paymentsOpen() || !paystackSecret()) return { error: "Card payment isn’t available yet. Please pay by bank transfer." };
  let amountKobo: number | undefined;
  if (formData.get("option") === "instalment") {
    const range = instalmentFor(r);
    if (!range) return { error: "Instalments aren’t available for this registration. Please refresh the page." };
    const typed = Number(String(formData.get("amount") ?? "").replace(/[,\s₦]/g, ""));
    amountKobo = Math.round(typed * 100);
    if (!(amountKobo >= range.minKobo && amountKobo <= range.maxKobo)) {
      return {
        error: `Enter an amount from ${formatNaira(range.minKobo)} to ${formatNaira(range.maxKobo)}.`,
        values: echo(formData),
      };
    }
  } else {
    amountKobo = payOptions(r).find((o) => o.key === formData.get("option"))?.amountKobo;
  }
  if (!amountKobo) return { error: "This amount is no longer available. Please refresh the page." };

  const url = await startPaystackCheckout(r, amountKobo);
  if (!url) return { error: "We couldn’t start the card payment. Please try again, or pay by bank transfer." };
  redirect(url);
}

const claimSchema = z.object({
  amount: z
    .string()
    .transform((s) => Number(s.replace(/[,\s₦]/g, "")))
    .pipe(z.number().positive("Enter the amount you sent.").max(100_000_000)),
  payerName: z.string().trim().min(2, "Enter the name on the account you sent from.").max(120),
  paidOn: z.iso.date("Enter the date you sent it."),
  note: z.string().trim().max(300).optional(),
});

/** The registrant tells us they've sent a transfer, so the team can look for it. */
export async function claimTransferAction(_prev: PayFormState, formData: FormData): Promise<PayFormState> {
  const ip = clientIp(await headers());
  if (!rateLimit(`claim:${ip}`, 5, 30 * 60_000)) return { error: "Too many attempts. Please message us on WhatsApp instead.", values: echo(formData) };

  const r = await loadPayable(formData.get("reference"));
  if (!r) return { error: "We couldn’t find that registration.", values: echo(formData) };
  if (!paymentsOpen() || !payOptions(r).length) return { error: "This registration has nothing to pay right now.", values: echo(formData) };
  if (pendingClaim(r.id)) return { error: "We’re already checking a transfer you told us about. We’ll update this page once it’s matched.", values: echo(formData) };

  const parsed = claimSchema.safeParse({
    amount: formData.get("amount"),
    payerName: formData.get("payerName"),
    paidOn: formData.get("paidOn"),
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the details.", values: echo(formData) };

  const paidAt = new Date(`${parsed.data.paidOn}T12:00:00+01:00`);
  const now = Date.now();
  if (paidAt.getTime() > now + 36 * 3600_000 || paidAt.getTime() < now - 120 * 86400_000) {
    return { error: "Enter the date you sent the transfer.", values: echo(formData) };
  }
  const amountKobo = Math.round(parsed.data.amount * 100);
  const a = amountsFor(r);
  if (amountKobo > a.balanceKobo) return { error: `That is more than the balance (${formatNaira(a.balanceKobo)}). Please check the amount.`, values: echo(formData) };

  claimTransfer(r, { amountKobo, payerName: parsed.data.payerName, paidAt, note: parsed.data.note });
  after(() =>
    sendTeamPaymentNotice(
      `Transfer to check · ${r.reference}`,
      [`${r.fullName} says they sent ${formatNaira(amountKobo)} by transfer on ${parsed.data.paidOn}, from ${parsed.data.payerName}.`],
      "Check the bank statement, then confirm or reject it on the registration in the admin dashboard.",
    ),
  );
  refresh();
  return { ok: "Thank you. We’ll check our account and confirm your payment, usually within one working day." };
}
