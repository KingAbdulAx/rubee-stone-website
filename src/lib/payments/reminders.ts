import "server-only";
import { and, eq, gt, lte, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { auditLog, payments, registrations } from "@/lib/db/schema";
import { amountsFor } from "./service";

function reminderHours() {
  const n = Number(process.env.PAYMENT_REMINDER_HOURS);
  return Number.isFinite(n) && n > 0 ? n : 48;
}

/** Pending registrations close to their deadline, not yet reminded, with nothing waiting to be checked. */
export function remindersDue(now = new Date()) {
  const soon = new Date(now.getTime() + reminderHours() * 3600_000);
  const rows = getDb()
    .select()
    .from(registrations)
    .where(
      and(
        eq(registrations.state, "pending_payment"),
        gt(registrations.paymentDeadline, now),
        lte(registrations.paymentDeadline, soon),
        sql`not exists (select 1 from ${auditLog} where ${auditLog.registrationId} = ${registrations.id} and ${auditLog.action} = 'payment_reminder_sent')`,
        sql`not exists (select 1 from ${payments} where ${payments.registrationId} = ${registrations.id} and ${payments.status} = 'claimed')`,
      ),
    )
    .all();
  return rows.flatMap((registration) => {
    const a = amountsFor(registration);
    if (!a) return [];
    const amountDueKobo = Math.max(0, a.confirmKobo - a.paidKobo);
    return amountDueKobo > 0 ? [{ registration, amountDueKobo }] : [];
  });
}

export function markReminderSent(registrationId: number) {
  getDb().insert(auditLog).values({ registrationId, actor: "system", action: "payment_reminder_sent" }).run();
}
