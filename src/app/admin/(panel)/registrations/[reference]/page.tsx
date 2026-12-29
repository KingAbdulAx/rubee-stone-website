import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { formatDateTime, lagosDay } from "@/lib/admin/format";
import { allowedMoves, getRegistrationDetail, isRegistrationState, stateLabels } from "@/lib/admin/registrations";
import { normaliseReference } from "@/lib/registration/service";
import { StateBadge } from "@/components/admin/StateBadge";
import { NoteForm, StateForm } from "@/components/admin/RegistrationForms";
import { RecordTransferForm, ReviewTransferForm } from "@/components/admin/PaymentForms";
import { FlashProvider } from "@/components/admin/Flash";
import { formatNaira } from "@/lib/payments/config";
import { earlyBirdDate } from "@/content/pricing";
import { amountsFor, paymentsFor } from "@/lib/payments/service";
import type { Payment, Registration } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Registration" };

export default function RegistrationPage({ params }: PageProps<"/admin/registrations/[reference]">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <RegistrationDetail params={params} />
    </Suspense>
  );
}

const umrahLabels = { first: "First Umrah", returning: "Has done Umrah before" } as const;

async function RegistrationDetail({ params }: { params: PageProps<"/admin/registrations/[reference]">["params"] }) {
  const admin = await getCurrentAdmin();
  const reference = normaliseReference((await params).reference);
  const detail = reference ? getRegistrationDetail(reference) : null;
  if (!detail) notFound();
  const { registration: r, history } = detail;
  const isAdmin = admin.role === "admin";
  const sensitiveHidden = <span className="text-muted">Hidden (admin accounts only)</span>;

  return (
    <FlashProvider>
      <div className="space-y-8">
        <div>
          <Link href="/admin" className="text-sm text-primary underline underline-offset-4">
            ← All registrations
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-4xl text-primary">{r.fullName}</h1>
            <StateBadge state={r.state} />
          </div>
          <p className="mt-1 font-mono text-sm text-muted">{r.reference}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <Card title="Contact">
              <Row label="Phone">
                <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="text-primary underline underline-offset-4">
                  {r.phone}
                </a>
              </Row>
              <Row label="Email">
                <a href={`mailto:${r.email}`} className="text-primary underline underline-offset-4">
                  {r.email}
                </a>
              </Row>
              <Row label="City">{r.city}</Row>
              <Row label="Umrah">{umrahLabels[r.umrahExperience as keyof typeof umrahLabels] ?? r.umrahExperience}</Row>
            </Card>

            <Card title="Group">
              <Row label="People">{r.partySize}</Row>
              <Row label="Travelling with">{r.companions}</Row>
              <Row label="Rooming">{r.roomingPreference}</Row>
            </Card>

            <Card title="Emergency contact">
              <Row label="Name">{r.emergencyName}</Row>
              <Row label="Relationship">{r.emergencyRelationship}</Row>
              <Row label="Phone">{r.emergencyPhone}</Row>
            </Card>

            <Card title="Needs">
              <Row label="Accessibility or health">
                {isAdmin ? r.accessibilityNeeds : r.accessibilityNeeds ? sensitiveHidden : null}
              </Row>
              <Row label="Dietary">{isAdmin ? r.dietaryNeeds : r.dietaryNeeds ? sensitiveHidden : null}</Row>
              <Row label="Consent to use">{r.healthConsent ? "Yes" : "No"}</Row>
            </Card>

            <Card title="Consents">
              <Row label="Understands places">{r.consentInterest ? "Yes" : "No"}</Row>
              <Row label="Terms and cancellation">{r.consentTerms ? "Agreed" : "No"}</Row>
              <Row label="Privacy notice">{r.consentPrivacy ? "Agreed" : "No"}</Row>
              <Row label="Future updates">{r.consentUpdates ? "Yes" : "No"}</Row>
            </Card>

            <Card title="Record">
              <Row label="Registered">{formatDateTime(r.createdAt)}</Row>
              <Row label="Last updated">{formatDateTime(r.updatedAt)}</Row>
              <Row label="Payment due">{r.paymentDeadline ? formatDateTime(r.paymentDeadline) : null}</Row>
              <Row label="Source">{r.source}</Row>
            </Card>
          </div>

          <div className="space-y-6">
            <PaymentsCard r={r} isAdmin={isAdmin} />
            {isAdmin && (
              <Card title="Change state">
                <StateForm
                  reference={r.reference}
                  options={allowedMoves[r.state].map((s) => ({ value: s, label: stateLabels[s] }))}
                />
              </Card>
            )}
            {isAdmin && (
              <Card title="Add a note">
                <NoteForm reference={r.reference} />
              </Card>
            )}
            <Card title="History">
              <ol className="space-y-4">
                {history.map((h) => (
                  <li key={h.id} className="border-l-2 border-line pl-3 text-sm">
                    <div className="font-semibold">{historyLabel(h.action)}</div>
                    {h.detail && (
                      <div className="whitespace-pre-wrap break-words">{historyDetail(h.action, h.detail)}</div>
                    )}
                    <div className="text-xs text-muted">
                      {formatDateTime(h.createdAt)} · {h.actor}
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      </div>
    </FlashProvider>
  );
}

function historyDetail(action: string, detail: string) {
  const state = action === "registered" ? detail.replace(/^state=/, "") : null;
  return state && isRegistrationState(state) ? `As: ${stateLabels[state]}` : detail;
}

function historyLabel(action: string) {
  return (
    {
      registered: "Registered",
      state_changed: "State changed",
      note: "Note",
      payment_deadline_passed: "Payment deadline passed",
      payment_received: "Payment received",
      transfer_claimed: "Says they sent a transfer",
      transfer_rejected: "Transfer not found",
      paid_without_place: "Paid, but no place left",
      payment_reminder_sent: "Payment reminder sent",
    }[action] ?? action
  );
}

const paymentStatusLabels: Record<Payment["status"], string> = {
  initialized: "Checkout started",
  claimed: "To check",
  success: "Received",
  failed: "Failed",
  rejected: "Not received",
  unmatched: "Unmatched",
};

function PaymentsCard({ r, isAdmin }: { r: Registration; isAdmin: boolean }) {
  const a = amountsFor(r);
  // Checkouts that were started and never finished are noise here; Paystack keeps them.
  const list = paymentsFor(r.id).filter((p) => p.status !== "initialized");
  const claimed = list.filter((p) => p.status === "claimed");
  return (
    <Card title="Payments">
      <Row label="Package">{`${formatNaira(a.dueKobo)}${r.partySize > 1 ? ` (${r.partySize} people)` : ""}`}</Row>
      <Row label="Price">{a.earlyBirdEarned ? "Early bird" : "Standard"}</Row>
      <Row label="Deposit">{formatNaira(a.depositKobo)}</Row>
      <Row label="Paid">{formatNaira(a.paidKobo)}</Row>
      <Row label="Balance">{formatNaira(a.balanceKobo)}</Row>
      {a.earlyBirdLeftKobo !== null && a.paidKobo > 0 && (
        <Row label="Left at early bird price">{`${formatNaira(a.earlyBirdLeftKobo)} by ${earlyBirdDate}`}</Row>
      )}
      {list.length > 0 && (
        <ul className="divide-y divide-line border-t border-line text-sm">
          {list.map((p) => (
            <li key={p.id} className="py-3">
              <div className="flex justify-between gap-3">
                <span className="font-semibold">{formatNaira(p.amountKobo)}</span>
                <span
                  className={
                    p.status === "success"
                      ? "text-emerald-800"
                      : p.status === "claimed"
                        ? "text-warm-brown"
                        : "text-muted"
                  }
                >
                  {paymentStatusLabels[p.status]}
                </span>
              </div>
              <div className="text-xs text-muted">
                {p.method === "paystack" ? "Paystack" : "Transfer"} · {formatDateTime(p.paidAt ?? p.createdAt)}
                {p.payerName ? ` · ${p.payerName}` : ""}
              </div>
              {p.providerReference && <div className="font-mono text-xs text-muted">{p.providerReference}</div>}
              {p.narration && <div className="text-xs text-muted">{p.narration}</div>}
              {isAdmin && p.status === "claimed" && (
                <div className="mt-3 rounded-xl bg-surface p-3">
                  <ReviewTransferForm paymentId={p.id} amount={p.amountKobo / 100} paidOn={lagosDay(p.paidAt ?? p.createdAt)} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {claimed.length > 0 && !isAdmin && (
        <p className="text-sm text-muted">A transfer is waiting to be checked by an admin.</p>
      )}
      {isAdmin && (
        <details>
          <summary className="cursor-pointer text-sm font-semibold text-primary">
            Record a transfer from the bank statement
          </summary>
          <div className="mt-3">
            <RecordTransferForm reference={r.reference} />
          </div>
        </details>
      )}
    </Card>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <h2 className="eyebrow mb-4 text-muted">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 text-sm sm:grid-cols-[180px_1fr]">
      <div className="text-muted">{label}</div>
      <div className="whitespace-pre-wrap break-words">{children || <span className="text-muted">—</span>}</div>
    </div>
  );
}
