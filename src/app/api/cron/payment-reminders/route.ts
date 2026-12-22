import crypto from "node:crypto";
import { remindersDue, markReminderSent } from "@/lib/payments/reminders";
import { sendPaymentReminder } from "@/lib/registration/emails";
import { formatNaira } from "@/lib/payments/config";
import { expireOverduePayments } from "@/lib/registration/service";

/**
 * Run on a schedule (e.g. hourly) by the server's cron:
 *   curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/payment-reminders
 * Releases places whose deadline has passed and emails a reminder to anyone whose deadline
 * is within PAYMENT_REMINDER_HOURS (default 48). Each registration is reminded once.
 */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const ok =
    !!secret &&
    secret.length >= 16 &&
    given.length === secret.length &&
    crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return Response.json({ error: "Unauthorised" }, { status: 401 });

  const expired = expireOverduePayments();
  const due = remindersDue();
  let sent = 0;
  for (const { registration, amountDueKobo } of due) {
    const result = await sendPaymentReminder(registration, formatNaira(amountDueKobo));
    if (result.ok) {
      markReminderSent(registration.id);
      sent += 1;
    }
  }
  // A reminder that couldn't be sent (e.g. email not set up) is tried again on the next run.
  return Response.json({ expired: expired.length, due: due.length, reminded: sent });
}
