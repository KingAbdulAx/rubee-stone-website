import { after, type NextRequest } from "next/server";
import { sendTeamPaymentNotice } from "@/lib/registration/emails";
import { formatNaira } from "@/lib/payments/config";
import { notifyPaymentRecorded } from "@/lib/payments/notify";
import { validPaystackSignature, verifyAndRecordPaystack } from "@/lib/payments/service";

/**
 * Paystack calls this server to server when a charge succeeds. It is the guaranteed path:
 * it works even if the payer closes the browser. The signature is checked on the raw body,
 * then the transaction is verified with Paystack's API before anything is recorded.
 * Paystack retries until it gets a 200, so handling is idempotent.
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validPaystackSignature(raw, request.headers.get("x-paystack-signature"))) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string; amount?: number; currency?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Bad body" }, { status: 400 });
  }
  if (event.event !== "charge.success" || !event.data?.reference) return Response.json({ received: true });

  const reference = String(event.data.reference);
  const outcome = await verifyAndRecordPaystack(reference);
  // Paystack's API didn't answer: a 500 makes Paystack send the event again later.
  if (outcome.kind === "unverified") return Response.json({ error: "Could not verify" }, { status: 500 });
  if (outcome.kind === "unmatched" && outcome.firstTime) {
    const { payment } = outcome;
    after(() =>
      sendTeamPaymentNotice(
        `Paystack payment to match · ${formatNaira(payment.amountKobo)}`,
        [`Paystack received ${formatNaira(payment.amountKobo)} (${payment.currency}) with reference ${reference}, but it isn’t tied to a registration.`],
        "Match it to a registration under Payments in the admin dashboard.",
      ),
    );
  }
  if (outcome.kind === "success" && outcome.firstTime) {
    const { registration, payment, settle } = outcome;
    after(() => notifyPaymentRecorded(registration, payment, settle));
  }
  return Response.json({ received: true });
}
