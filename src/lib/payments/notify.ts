import "server-only";
import type { Payment, Registration } from "@/lib/db/schema";
import { sendPaymentReceived, sendTeamPaymentNotice } from "@/lib/registration/emails";
import { formatNaira } from "./config";
import { amountsFor, type SettleResult } from "./service";

/** Emails after a payment is recorded against a registration. Call inside after(). */
export async function notifyPaymentRecorded(r: Registration, payment: Payment, settle: SettleResult | null) {
  const a = amountsFor(r);
  const paidNow = formatNaira(payment.amountKobo);
  const how = payment.method === "paystack" ? "Paystack" : "bank transfer";
  if (!settle?.attention) {
    await sendPaymentReceived(r, {
      paidNow,
      paidTotal: a ? formatNaira(a.paidKobo) : paidNow,
      balance: a && a.balanceKobo > 0 ? formatNaira(a.balanceKobo) : null,
    });
  }
  await sendTeamPaymentNotice(
    `Payment ${paidNow} · ${r.reference}`,
    [
      `${r.fullName} paid ${paidNow} by ${how}.`,
      a ? `Paid so far ${formatNaira(a.paidKobo)} of ${formatNaira(a.dueKobo)}.` : "",
      `Status: ${r.state}${settle?.confirmedNow ? " (confirmed by this payment)" : ""}.`,
    ].filter(Boolean),
    settle?.attention,
  );
}
