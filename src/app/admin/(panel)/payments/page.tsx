import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { formatDateTime } from "@/lib/admin/format";
import { bankDetails, formatNaira, paystackSecret, pricing, registrationMode } from "@/lib/payments/config";
import { claimsToCheck, recentPayments, unmatchedPayments } from "@/lib/payments/service";
import { MatchPaymentForm, RecordTransferForm, ReviewTransferForm } from "@/components/admin/PaymentForms";
import { FlashProvider } from "@/components/admin/Flash";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading payments…</p>}>
      <Payments />
    </Suspense>
  );
}

async function Payments() {
  const admin = await getCurrentAdmin();
  const isAdmin = admin.role === "admin";
  const claims = claimsToCheck();
  const unmatched = unmatchedPayments();
  const recent = recentPayments();
  const { price, deposit } = pricing();
  const bank = bankDetails();

  return (
    <FlashProvider>
      <div className="space-y-8">
        <div>
          <Link href="/admin" className="text-sm text-primary underline underline-offset-4">
            ← All registrations
          </Link>
          <h1 className="mt-3 font-serif text-4xl text-primary">Payments</h1>
        </div>

        <Card title="Setup">
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            <Check ok={registrationMode() === "payments"} label="Payments mode (REGISTRATION_MODE=payments)" />
            <Check
              ok={!!price}
              label={
                price
                  ? `Price ${formatNaira(price * 100)} per person${deposit ? `, deposit ${formatNaira(deposit * 100)}` : ""}`
                  : "Package price (RETREAT_PRICE_NGN)"
              }
            />
            <Check
              ok={!!paystackSecret()}
              label={
                paystackSecret()
                  ? `Paystack (${paystackSecret()!.startsWith("sk_test_") ? "test keys" : "live keys"})`
                  : "Paystack key (PAYSTACK_SECRET_KEY)"
              }
            />
            <Check
              ok={!!bank}
              label={bank ? `Bank: ${bank.bankName} ${bank.accountNumber}` : "Bank details for transfers (BANK_*)"}
            />
          </ul>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title={`Transfers to check (${claims.length})`}>
            {claims.length === 0 && <p className="text-sm text-muted">Nothing to check.</p>}
            <ul className="divide-y divide-line">
              {claims.map(({ payment: p, reference, fullName }) => (
                <li key={p.id} className="space-y-2 py-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <Link
                      href={`/admin/registrations/${reference}`}
                      className="font-semibold text-primary underline underline-offset-4"
                    >
                      {fullName}
                    </Link>
                    <span className="font-semibold">{formatNaira(p.amountKobo)}</span>
                  </div>
                  <div className="text-xs text-muted">
                    <span className="font-mono">{reference}</span> · from {p.payerName} · sent{" "}
                    {formatDateTime(p.paidAt ?? p.createdAt)}
                    {p.narration ? ` · ${p.narration}` : ""}
                  </div>
                  {isAdmin && <ReviewTransferForm paymentId={p.id} amount={p.amountKobo / 100} />}
                </li>
              ))}
            </ul>
          </Card>

          <Card title={`Unmatched payments (${unmatched.length})`}>
            {unmatched.length === 0 && <p className="text-sm text-muted">None.</p>}
            <ul className="divide-y divide-line">
              {unmatched.map((p) => (
                <li key={p.id} className="space-y-2 py-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span>
                      {p.method === "paystack" ? "Paystack" : "Transfer"}
                      {p.payerName ? ` · ${p.payerName}` : ""}
                    </span>
                    <span className="font-semibold">
                      {formatNaira(p.amountKobo)}
                      {p.currency !== "NGN" ? ` (${p.currency})` : ""}
                    </span>
                  </div>
                  <div className="text-xs text-muted">
                    {formatDateTime(p.paidAt ?? p.createdAt)}
                    {p.providerReference ? ` · ${p.providerReference}` : ""}
                    {p.narration ? ` · ${p.narration}` : ""}
                  </div>
                  {isAdmin && <MatchPaymentForm paymentId={p.id} />}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {isAdmin && (
          <Card title="Record a transfer from the bank statement">
            <p className="mb-2 text-sm text-muted">
              Use the reference from the narration. If there isn’t one, leave it blank: the transfer is kept as
              unmatched until you match it.
            </p>
            <div className="max-w-xl">
              <RecordTransferForm />
            </div>
          </Card>
        )}

        <Card title="Recent payments">
          {recent.length === 0 ? (
            <p className="text-sm text-muted">No payments yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">When</th>
                    <th className="py-2 pr-3 font-semibold">Registration</th>
                    <th className="py-2 pr-3 font-semibold">Method</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recent.map(({ payment: p, reference, fullName }) => (
                    <tr key={p.id}>
                      <td className="py-2 pr-3 whitespace-nowrap">{formatDateTime(p.paidAt ?? p.updatedAt)}</td>
                      <td className="py-2 pr-3">
                        {reference ? (
                          <Link
                            href={`/admin/registrations/${reference}`}
                            className="text-primary underline underline-offset-4"
                          >
                            {fullName}
                          </Link>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="py-2 pr-3">{p.method === "paystack" ? "Paystack" : "Transfer"}</td>
                      <td className="py-2 pr-3">
                        {{
                          success: "Received",
                          rejected: "Not received",
                          failed: "Failed",
                        }[p.status as string] ?? p.status}
                      </td>
                      <td className="py-2 text-right">{formatNaira(p.amountKobo)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </FlashProvider>
  );
}

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-start gap-2">
      <span aria-hidden className={ok ? "text-emerald-700" : "text-ruby"}>
        {ok ? "✓" : "✗"}
      </span>
      <span>
        <span className="sr-only">{ok ? "Done: " : "Not set: "}</span>
        {label}
      </span>
    </li>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <h2 className="eyebrow mb-4 text-muted">{title}</h2>
      {children}
    </section>
  );
}
