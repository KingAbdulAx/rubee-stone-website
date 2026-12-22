import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { formatDate, formatDateTime } from "@/lib/admin/format";
import {
  dashboardSummary,
  isRegistrationState,
  LIST_LIMIT,
  listRegistrations,
  stateLabels,
} from "@/lib/admin/registrations";
import { registrationStates } from "@/lib/db/schema";
import { formatNaira, pricing, registrationMode } from "@/lib/payments/config";
import { claimsToCheck, unmatchedPayments } from "@/lib/payments/service";
import { field, primaryButton, secondaryButton } from "@/components/admin/styles";
import { StateBadge } from "@/components/admin/StateBadge";

export const metadata: Metadata = { title: "Registrations" };

export default function AdminHomePage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading registrations…</p>}>
      <Registrations searchParams={searchParams} />
    </Suspense>
  );
}

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

async function Registrations({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const admin = await getCurrentAdmin();
  const sp = await searchParams;
  const stateParam = one(sp.state);
  const state = isRegistrationState(stateParam) ? stateParam : undefined;
  const q = one(sp.q)?.slice(0, 100) ?? "";

  const summary = dashboardSummary();
  const { rows, count } = listRegistrations({ state, q });

  const exportQuery = new URLSearchParams();
  if (state) exportQuery.set("state", state);
  if (q) exportQuery.set("q", q);
  const exportHref = (sensitive: boolean) => {
    const p = new URLSearchParams(exportQuery);
    if (sensitive) p.set("sensitive", "1");
    const s = p.toString();
    return `/admin/export${s ? `?${s}` : ""}`;
  };

  const people = summary.byState.confirmed.people;
  const mode = registrationMode();
  const { price } = pricing();
  const toCheck = claimsToCheck().length + unmatchedPayments().length;
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-muted">Beyond the Sacred Days</p>
          <h1 className="font-serif text-4xl text-primary">Registrations</h1>
        </div>
        <div className="text-right text-sm text-muted">
          <p>Mode: {mode === "interest" ? "interest only (no payments yet)" : "payments"}</p>
          {mode === "payments" && <p>Price: {price ? `${formatNaira(price * 100)} per person` : "not set"}</p>}
          <Link href="/admin/payments" className="font-semibold text-primary underline underline-offset-4">
            Payments
          </Link>
        </div>
      </div>

      {toCheck > 0 && (
        <Link href="/admin/payments" className="block rounded-2xl border border-gold bg-gold-light/30 px-5 py-4 text-sm text-ink hover:border-primary">
          <strong>{toCheck} payment{toCheck === 1 ? "" : "s"} to check</strong> (transfers people told us about, or money not yet tied to a registration). Open Payments →
        </Link>
      )}

      <section aria-label="Summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Registrations" value={summary.total} />
        <Stat label="Places left" value={summary.placesRemaining} />
        <Stat label="Confirmed people" value={people} />
        <Stat label="Awaiting payment" value={summary.byState.pending_payment.count} />
      </section>

      <nav aria-label="Filter by state" className="flex flex-wrap gap-2">
        <FilterChip href={q ? `/admin?q=${encodeURIComponent(q)}` : "/admin"} active={!state} label="All" count={summary.total} />
        {registrationStates.map((s) => (
          <FilterChip
            key={s}
            href={`/admin?state=${s}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            active={state === s}
            label={stateLabels[s]}
            count={summary.byState[s].count}
          />
        ))}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <form action="/admin" className="flex w-full max-w-md gap-2">
          {state && <input type="hidden" name="state" value={state} />}
          <label htmlFor="q" className="sr-only">
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name, phone, email or reference"
            className={field}
          />
          <button type="submit" className={primaryButton}>
            Search
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          <a href={exportHref(false)} className={secondaryButton}>
            Download CSV
          </a>
          {admin.role === "admin" && (
            <a href={exportHref(true)} className={secondaryButton}>
              CSV with health details
            </a>
          )}
        </div>
      </div>

      <p className="text-sm text-muted">
        {count === 0
          ? "No registrations match."
          : `${count} registration${count === 1 ? "" : "s"}${count > LIST_LIMIT ? `, showing the newest ${LIST_LIMIT}` : ""}.`}
      </p>

      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">People</th>
                <th className="px-4 py-3 font-semibold">State</th>
                <th className="px-4 py-3 font-semibold">Registered</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line align-top">
                  <td className="px-4 py-3 font-mono whitespace-nowrap">
                    <Link href={`/admin/registrations/${r.reference}`} className="text-primary underline underline-offset-4">
                      {r.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{r.fullName}</div>
                    <div className="text-muted">{r.email}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{r.phone}</td>
                  <td className="px-4 py-3">{r.partySize}</td>
                  <td className="px-4 py-3">
                    <StateBadge state={r.state} />
                    {r.state === "pending_payment" && r.paymentDeadline && (
                      <div className="mt-1 text-xs text-muted">Due {formatDate(r.paymentDeadline)}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted">{formatDateTime(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="font-serif text-3xl text-primary">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </div>
  );
}

function FilterChip({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
        active ? "border-primary bg-primary text-on-primary" : "border-line bg-white text-ink hover:border-primary"
      }`}
    >
      {label} <span className={active ? "opacity-80" : "text-muted"}>{count}</span>
    </Link>
  );
}
