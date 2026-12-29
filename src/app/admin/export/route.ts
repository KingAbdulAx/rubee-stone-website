import { readSession } from "@/lib/admin/session";
import { exportRows, isRegistrationState, logAdminEvent, stateLabels } from "@/lib/admin/registrations";
import { formatDateTime } from "@/lib/admin/format";
import type { Registration } from "@/lib/db/schema";
import { paidKobo } from "@/lib/payments/service";

/** Quotes a CSV cell and stops spreadsheet apps from running it as a formula. */
function cell(value: unknown) {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const yesNo = (v: boolean) => (v ? "Yes" : "No");

const columns: [string, (r: Registration) => unknown][] = [
  ["Reference", (r) => r.reference],
  ["State", (r) => stateLabels[r.state]],
  ["Full name", (r) => r.fullName],
  ["Phone", (r) => r.phone],
  ["Email", (r) => r.email],
  ["City", (r) => r.city],
  ["Umrah", (r) => (r.umrahExperience === "first" ? "First Umrah" : "Returning")],
  ["People", (r) => r.partySize],
  ["Travelling with", (r) => r.companions],
  ["Rooming", (r) => r.roomingPreference],
  ["Emergency name", (r) => r.emergencyName],
  ["Emergency relationship", (r) => r.emergencyRelationship],
  ["Emergency phone", (r) => r.emergencyPhone],
  ["Payment due", (r) => formatDateTime(r.paymentDeadline)],
  ["Paid (NGN)", (r) => paidKobo(r.id) / 100],
  ["Terms agreed", (r) => yesNo(r.consentTerms)],
  ["Updates consent", (r) => yesNo(r.consentUpdates)],
  ["Registered (WAT)", (r) => formatDateTime(r.createdAt)],
];

const sensitiveColumns: [string, (r: Registration) => unknown][] = [
  ["Accessibility or health", (r) => r.accessibilityNeeds],
  ["Dietary", (r) => r.dietaryNeeds],
];

export async function GET(request: Request) {
  const admin = await readSession();
  if (!admin) return new Response("Sign in first.", { status: 401 });

  const url = new URL(request.url);
  const stateParam = url.searchParams.get("state");
  const state = isRegistrationState(stateParam) ? stateParam : undefined;
  const q = url.searchParams.get("q")?.slice(0, 100) || undefined;
  const wantsSensitive = url.searchParams.get("sensitive") === "1";
  if (wantsSensitive && admin.role !== "admin") {
    return new Response("Health details are for admin accounts only.", { status: 403 });
  }

  const cols = wantsSensitive ? [...columns, ...sensitiveColumns] : columns;
  const rows = exportRows({ state, q });
  const lines = [cols.map(([h]) => cell(h)).join(","), ...rows.map((r) => cols.map(([, get]) => cell(get(r))).join(","))];

  logAdminEvent(
    admin.email,
    "export",
    [`rows=${rows.length}`, state ? `state=${state}` : null, q ? `q=${q}` : null, wantsSensitive ? "with health details" : null]
      .filter(Boolean)
      .join(" "),
  );

  const date = new Date().toISOString().slice(0, 10);
  // A byte-order mark so Excel opens the file as UTF-8.
  return new Response(`﻿${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="btsd-registrations-${date}${wantsSensitive ? "-health" : ""}.csv"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
