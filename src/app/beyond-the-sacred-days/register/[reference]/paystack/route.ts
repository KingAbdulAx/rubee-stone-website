import { after, type NextRequest } from "next/server";
import { notifyPaymentRecorded } from "@/lib/payments/notify";
import { verifyAndRecordPaystack } from "@/lib/payments/service";
import { normaliseReference } from "@/lib/registration/service";

/**
 * Paystack sends the payer back here after checkout. We verify with Paystack (never trust the
 * browser) and send them to their registration page with the outcome.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/beyond-the-sacred-days/register/[reference]/paystack">) {
  const { reference: raw } = await ctx.params;
  const reference = normaliseReference(decodeURIComponent(raw));
  const base = new URL(`/beyond-the-sacred-days/register/${reference ?? ""}`, request.nextUrl.origin);
  const trx = request.nextUrl.searchParams.get("reference") || request.nextUrl.searchParams.get("trxref");

  if (!reference || !trx || !trx.startsWith(`${reference}-`)) {
    base.searchParams.set("payment", "unknown");
    return Response.redirect(base, 303);
  }

  const outcome = await verifyAndRecordPaystack(trx);
  if (outcome.kind === "success") {
    if (outcome.firstTime) {
      const { registration, payment, settle } = outcome;
      after(() => notifyPaymentRecorded(registration, payment, settle));
    }
    base.searchParams.set("payment", "success");
  } else if (outcome.kind === "not_paid") {
    base.searchParams.set("payment", outcome.status === "abandoned" ? "cancelled" : outcome.status === "failed" ? "failed" : "pending");
  } else {
    // Unverified (Paystack didn't answer) or unmatched: the webhook settles it; the team is told.
    base.searchParams.set("payment", "pending");
  }
  return Response.redirect(base, 303);
}
