import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/Container";
import { WhatsAppButton } from "@/components/ui/Button";
import { StarMark } from "@/components/ui/Icons";
import { contact, whatsappLink } from "@/content/site";
import { retreat } from "@/content/retreat";
import type { Registration, RegistrationState } from "@/lib/db/schema";
import { balanceDueDate, earlyBirdDate } from "@/content/pricing";
import { CardPayForm, InstalmentForm, TransferClaimForm } from "@/components/register/PaymentForms";
import { bankDetails, formatNaira, paymentsOpen, paystackSecret } from "@/lib/payments/config";
import { amountsFor, instalmentFor, payOptions, paymentsFor, pendingClaim } from "@/lib/payments/service";
import { isPreviewSite } from "@/lib/preview";
import { expireOverduePayments, getRegistrationByReference, normaliseReference } from "@/lib/registration/service";

export const metadata: Metadata = {
  title: "Your registration",
  robots: { index: false, follow: false },
};

const stateCopy: Record<RegistrationState | "failed_paid", { label: string; title: string; text: string }> = {
  received: {
    label: "Interest received",
    title: "We’ve received your registration",
    text: "Thank you. Our team will contact you on WhatsApp or by phone to guide you through the documents, the application and payment.",
  },
  pending_payment: {
    label: "Awaiting payment",
    title: "Your place is being held",
    text: "Your place is held until your payment deadline. You can pay below by card or bank transfer.",
  },
  confirmed: {
    label: "Confirmed",
    title: "Your place is confirmed",
    text: "Alhamdulillah, your payment has been received and your place is confirmed. We will send you the date for our online pre-departure orientation and any other details you need.",
  },
  failed_paid: {
    label: "Payment received",
    title: "We’ve received your payment",
    text: "Our team will be in touch about your place shortly.",
  },
  failed: {
    label: "Payment not completed",
    title: "Your payment wasn’t completed",
    text: "Your place is no longer held. If you would still like to join, please message us and we will help.",
  },
  unmatched: {
    label: "Checking your payment",
    title: "We’re matching your payment",
    text: "We have received a payment we are matching to your registration. We will confirm shortly.",
  },
  waitlisted: {
    label: "Waiting list",
    title: "You’re on the waiting list",
    text: "All places are currently taken. If a place opens up, we will contact you straight away.",
  },
  cancelled: {
    label: "Cancelled",
    title: "This registration was cancelled",
    text: "If you think this is a mistake, please contact us.",
  },
};

const paymentNotice: Record<string, { tone: "good" | "info" | "bad"; text: string }> = {
  success: { tone: "good", text: "Thank you, your payment went through." },
  pending: { tone: "info", text: "We’re confirming your payment with Paystack. This page will update shortly; refresh in a minute." },
  cancelled: { tone: "info", text: "The card payment was cancelled. You can try again below." },
  failed: { tone: "bad", text: "The card payment didn’t go through. You can try again, or pay by bank transfer." },
  unknown: { tone: "info", text: "We couldn’t check that payment. If money left your account, message us and we’ll sort it out." },
};

export default function StatusPage({ params, searchParams }: PageProps<"/beyond-the-sacred-days/register/[reference]">) {
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-2xl">
        <Suspense fallback={<p className="text-center text-muted">Loading your registration…</p>}>
          <Status params={params} searchParams={searchParams} />
        </Suspense>
      </Container>
    </section>
  );
}

async function Status({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { reference: raw } = await params;
  const { payment } = await searchParams;
  await connection();
  const reference = normaliseReference(decodeURIComponent(raw));
  if (!reference || isPreviewSite) notFound();
  expireOverduePayments();
  const r = getRegistrationByReference(reference);
  if (!r) notFound();

  const amounts = paymentsOpen() ? amountsFor(r) : null;
  const copy = stateCopy[r.state === "failed" && amounts && amounts.paidKobo > 0 ? "failed_paid" : r.state];
  const notice = typeof payment === "string" ? paymentNotice[payment] : undefined;
  const firstName = r.fullName.trim().split(/\s+/)[0];
  const wa = whatsappLink(`Assalamu alaikum. My registration reference is ${r.reference}.`);

  return (
    <div className="rounded-3xl border border-line bg-bg p-8 text-center shadow-sm sm:p-12">
      <StarMark className="mx-auto h-9 w-9" />
      <p className="eyebrow mt-6 text-accent">{copy.label}</p>
      <h1 className="mt-4 font-serif text-4xl text-primary sm:text-5xl">{copy.title}</h1>
      <p className="mt-4 text-lg text-ink">Assalamu alaikum {firstName},</p>
      <p className="mx-auto mt-3 max-w-lg text-lg leading-relaxed text-muted">{copy.text}</p>
      {notice && (
        <p
          role="status"
          className={`mx-auto mt-6 max-w-lg rounded-2xl px-5 py-3 text-sm ${notice.tone === "bad" ? "bg-ruby/10 text-ruby" : notice.tone === "good" ? "bg-gold/20 text-ink" : "bg-surface text-ink"}`}
        >
          {notice.text}
        </p>
      )}

      <dl className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-4 text-left">
        <div className="rounded-2xl bg-surface px-5 py-4">
          <dt className="eyebrow text-[0.65rem] text-accent">Reference</dt>
          <dd className="mt-1 font-serif text-2xl tracking-wide text-primary">{r.reference}</dd>
        </div>
        <div className="rounded-2xl bg-surface px-5 py-4">
          <dt className="eyebrow text-[0.65rem] text-accent">People</dt>
          <dd className="mt-1 font-serif text-2xl text-primary">{r.partySize}</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm text-muted">Keep your reference. We have also sent it to your email.</p>

      {amounts && <PaymentSection r={r} />}

      <div className="mt-8 flex justify-center">
        <WhatsAppButton href={wa} label="Message us on WhatsApp" />
      </div>
      <p className="mt-6 text-sm text-muted">
        {retreat.name} · {retreat.dates} · Call <a href={contact.phoneHref} className="underline">{contact.phoneDisplay}</a>
      </p>
    </div>
  );
}

function PaymentSection({ r }: { r: Registration }) {
  const a = amountsFor(r);
  const options = payOptions(r);
  const claim = pendingClaim(r.id);
  const bank = bankDetails();
  const history = paymentsFor(r.id).filter((p) => p.status === "success" || p.status === "claimed");
  const deadline =
    r.state === "pending_payment" && r.paymentDeadline
      ? r.paymentDeadline.toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", weekday: "long", day: "numeric", month: "long" })
      : null;
  const showSummary = a.paidKobo > 0 || options.length > 0 || !!claim;
  if (!showSummary) return null;
  const depositLeft = options.find((o) => o.key === "deposit")?.amountKobo ?? null;
  const instalment = instalmentFor(r);
  const suggested = depositLeft ?? options[0]?.amountKobo ?? a.balanceKobo;

  return (
    <div className="mt-10 border-t border-line pt-10 text-left">
      <h2 className="text-center font-serif text-3xl text-primary">Payment</h2>
      <dl className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 text-sm">
        <Row
          label={`${a.earlyBirdEarned ? "Early bird package" : "Package"}${r.partySize > 1 ? ` (${r.partySize} people)` : ""}`}
          value={formatNaira(a.dueKobo)}
        />
        {depositLeft !== null && <Row label="Deposit to confirm your place" value={formatNaira(a.depositKobo)} />}
        <Row label="Paid so far" value={formatNaira(a.paidKobo)} />
        <Row label="Balance" value={formatNaira(a.balanceKobo)} strong />
      </dl>
      {deadline && (
        <p className="mt-4 text-center text-ink">
          Please pay {depositLeft !== null ? "at least the deposit" : "in full"} by <strong>{deadline}</strong> to keep your place.
        </p>
      )}
      {a.balanceKobo > 0 && options.length > 0 && (
        <p className="mx-auto mt-4 max-w-md text-center text-sm leading-relaxed text-muted">
          {a.earlyBirdLeftKobo !== null && (
            <>
              Pay {formatNaira(a.earlyBirdLeftKobo)} by <strong className="text-ink">{earlyBirdDate}</strong> and you’re fully
              paid at the early bird price.{" "}
            </>
          )}
          {(depositLeft !== null || instalment) && (
            <>
              {a.earlyBirdLeftKobo !== null ? "Otherwise, the" : "The"} balance can be paid in instalments, with everything paid
              by <strong className="text-ink">{balanceDueDate}</strong>.
            </>
          )}
        </p>
      )}

      {claim && (
        <p role="status" className="mx-auto mt-6 max-w-md rounded-2xl bg-surface px-5 py-4 text-center text-sm text-ink">
          You told us about a transfer of {formatNaira(claim.amountKobo)}. We’re checking our account and will confirm it here.
        </p>
      )}

      {options.length > 0 && (
        <div className="mx-auto mt-8 grid max-w-xl gap-6 sm:grid-cols-2">
          {paystackSecret() && (
            <div className="rounded-2xl border border-line p-6">
              <h3 className="eyebrow text-accent">Pay by card</h3>
              <p className="mt-2 mb-5 text-sm text-muted">{r.state === "confirmed" ? "Pay online now." : "Pay online now. Your place is confirmed straight away."}</p>
              <CardPayForm reference={r.reference} options={options.map((o) => ({ key: o.key, label: o.label, amount: formatNaira(o.amountKobo) }))} />
              {instalment && (
                <InstalmentForm reference={r.reference} min={formatNaira(instalment.minKobo)} max={formatNaira(instalment.maxKobo)} />
              )}
            </div>
          )}
          {bank && (
            <div className={`rounded-2xl border border-line p-6 ${paystackSecret() ? "" : "sm:col-span-2"}`}>
              <h3 className="eyebrow text-accent">Pay by bank transfer</h3>
              <dl className="mt-3 space-y-2 text-sm">
                <BankRow label="Bank" value={bank.bankName} />
                <BankRow label="Account name" value={bank.accountName} />
                <BankRow label="Account number" value={bank.accountNumber} mono />
                <BankRow label="Narration / description" value={r.reference} mono />
              </dl>
              <p className="mt-3 text-sm text-muted">
                Please put <strong className="text-ink">{r.reference}</strong> in the narration so we can match your payment. {depositLeft !== null ? `Send at least ${formatNaira(depositLeft)}.` : "You can send the full balance or an instalment."}
              </p>
              {!claim && (
                <details className="mt-5">
                  <summary className="cursor-pointer text-sm font-medium text-primary underline underline-offset-4">Already sent it? Tell us</summary>
                  <div className="mt-4">
                    <TransferClaimForm reference={r.reference} suggestedAmount={suggested / 100} />
                  </div>
                </details>
              )}
            </div>
          )}
          {!paystackSecret() && !bank && (
            <p className="text-center text-muted sm:col-span-2">Our team will send you the payment details on WhatsApp.</p>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="mx-auto mt-8 max-w-md">
          <h3 className="eyebrow text-center text-accent">Your payments</h3>
          <ul className="mt-3 divide-y divide-line text-sm">
            {history.map((p) => (
              <li key={p.id} className="flex justify-between gap-4 py-2">
                <span className="text-muted">
                  {(p.paidAt ?? p.createdAt).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", year: "numeric" })} ·{" "}
                  {p.method === "paystack" ? "Card (Paystack)" : "Bank transfer"}
                </span>
                <span className={p.status === "claimed" ? "text-muted" : "text-ink"}>
                  {formatNaira(p.amountKobo)}
                  {p.status === "claimed" ? " (checking)" : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right ${strong ? "font-serif text-xl text-primary" : "text-ink"}`}>{value}</dd>
    </>
  );
}

function BankRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-ink ${mono ? "font-semibold tracking-wider" : ""}`}>{value}</dd>
    </div>
  );
}
