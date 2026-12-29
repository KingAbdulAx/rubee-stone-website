import "server-only";
import { contact, whatsappLink } from "@/content/site";
import { itinerary, retreat } from "@/content/retreat";
import type { Registration } from "@/lib/db/schema";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { balanceDueDate, earlyBirdDate } from "@/content/pricing";
import { formatNaira, siteUrl } from "@/lib/payments/config";
import type { Amounts } from "@/lib/payments/plan";


export function statusUrl(reference: string) {
  return `${siteUrl()}/beyond-the-sacred-days/register/${reference}`;
}

function firstName(full: string) {
  return full.trim().split(/\s+/)[0] ?? full;
}

/** Email to the person who registered. */
export async function sendRegistrationReceived(r: Registration) {
  const name = escapeHtml(firstName(r.fullName));
  const link = statusUrl(r.reference);
  const wa = whatsappLink(`Assalamu alaikum. My registration reference is ${r.reference}.`);
  const waitlisted = r.state === "waitlisted";
  const title = waitlisted ? "You’re on the waiting list" : "We’ve received your registration";
  const next = waitlisted
    ? "All places are currently taken, so you are on the waiting list. If a place opens up, we will contact you straight away."
    : r.state === "pending_payment"
      ? `Your place is held until ${r.paymentDeadline ? r.paymentDeadline.toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "long", year: "numeric" }) : "your payment deadline"}. You can pay by card or bank transfer from your registration page.`
      : "Thank you for registering. Our team will contact you on WhatsApp or by phone to guide you through the documents, the application and payment.";

  const html = emailLayout(
    title,
    `<p style="font-size:16px;line-height:1.6">Assalamu alaikum ${name},</p>
<p style="font-size:16px;line-height:1.6">${next}</p>
<p style="font-size:16px;line-height:1.6;margin:24px 0">Your reference: <strong style="font-size:18px;letter-spacing:1px">${r.reference}</strong></p>
<p style="margin:24px 0"><a href="${link}" style="background:#5e0b15;color:#faf4ec;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14px;letter-spacing:1px">View your registration</a></p>
<p style="font-size:15px;line-height:1.6">Questions? Message us on <a href="${wa}" style="color:#5e0b15">WhatsApp</a> or call ${contact.phoneDisplay}.</p>
<p style="font-size:15px;line-height:1.6;color:#6e4b34">${retreat.name} · ${retreat.dates} · ${retreat.cities}</p>`,
  );
  const text = `Assalamu alaikum ${firstName(r.fullName)},

${next}

Your reference: ${r.reference}
View your registration: ${link}

Questions? WhatsApp or call ${contact.phoneDisplay}.
${retreat.name} · ${retreat.dates}`;

  return sendEmail({ to: r.email, subject: `${title} · ${r.reference}`, html, text, replyTo: contact.email });
}

/** Short notice to the Rubee-Stone team. No sensitive details in the email; they are in the admin. */
export async function sendTeamNotice(r: Registration) {
  const to = process.env.NOTIFY_EMAIL;
  if (!to) return { ok: false, skipped: true } as const;
  const html = emailLayout(
    `New registration · ${r.reference}`,
    `<p style="font-size:15px;line-height:1.6"><strong>${escapeHtml(r.fullName)}</strong> registered (${r.partySize} ${r.partySize === 1 ? "person" : "people"}).</p>
<p style="font-size:15px;line-height:1.6">Phone: ${escapeHtml(r.phone)}<br>Email: ${escapeHtml(r.email)}<br>Status: ${r.state}</p>
<p style="font-size:14px;color:#6e4b34">Full details, including any accessibility needs, are in the admin dashboard.</p>`,
  );
  const text = `New registration ${r.reference}: ${r.fullName} (${r.partySize}). Phone ${r.phone}, email ${r.email}, status ${r.state}.`;
  return sendEmail({ to: to.split(",").map((s) => s.trim()), subject: `New registration · ${r.reference}`, html, text });
}

/* ---------- Payments ---------- */

const p = (html: string) => `<p style="font-size:16px;line-height:1.6">${html}</p>`;
const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${href}" style="background:#5e0b15;color:#faf4ec;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14px;letter-spacing:1px">${label}</a></p>`;

function lagosDate(d: Date) {
  return d.toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

const itineraryHtml = `<h2 style="font-size:18px;color:#5e0b15;margin:28px 0 8px">Your itinerary</h2>
<table style="width:100%;border-collapse:collapse;font-size:15px;line-height:1.5">${itinerary.days
  .map((d) => `<tr><td style="padding:6px 12px 6px 0;white-space:nowrap;vertical-align:top;color:#6e4b34">${d.date}</td><td style="padding:6px 0">${d.text}</td></tr>`)
  .join("")}</table>
<p style="font-size:14px;line-height:1.6;color:#6e4b34">${itinerary.note}</p>`;
const itineraryText = `Your itinerary\n${itinerary.days.map((d) => `${d.date}: ${d.text}`).join("\n")}\n${itinerary.note}`;

/** Sent when a payment is recorded (Paystack or a transfer the team confirmed). */
export async function sendPaymentReceived(
  r: Registration,
  { paidNow, plan }: { paidNow: string; plan: Amounts },
) {
  const link = statusUrl(r.reference);
  const confirmed = r.state === "confirmed";
  const title = confirmed ? "Your place is confirmed" : "We’ve received your payment";
  const lines = [
    `We’ve received your payment of <strong>${paidNow}</strong>. Jazakallahu khairan.`,
    confirmed
      ? "Alhamdulillah, your place on the retreat is confirmed. We will send you the date for our online pre-departure orientation and any other details you need."
      : "Our team will be in touch about your place shortly.",
    plan.balanceKobo > 0
      ? `Paid so far: ${formatNaira(plan.paidKobo)}. Balance to pay: <strong>${formatNaira(plan.balanceKobo)}</strong>, in instalments if you like, by ${balanceDueDate}. You can pay it from your registration page.`
      : "Your package is now fully paid.",
    plan.earlyBirdLeftKobo !== null
      ? `Early bird: pay the remaining <strong>${formatNaira(plan.earlyBirdLeftKobo)}</strong> by ${earlyBirdDate} and you will be fully paid at the early bird price.`
      : "",
  ].filter(Boolean);

  const html = emailLayout(
    title,
    `${p(`Assalamu alaikum ${escapeHtml(firstName(r.fullName))},`)}
${lines.map(p).join("\n")}
${p(`Your reference: <strong style="letter-spacing:1px">${r.reference}</strong>`)}
${button(link, "View your registration")}
${confirmed ? itineraryHtml : ""}
<p style="font-size:15px;line-height:1.6;color:#6e4b34">${retreat.name} · ${retreat.dates} · ${retreat.cities}</p>`,
  );
  const text = `Assalamu alaikum ${firstName(r.fullName)},

${lines.map((l) => l.replace(/<[^>]+>/g, "")).join("\n\n")}

Your reference: ${r.reference}
View your registration: ${link}${confirmed ? `\n\n${itineraryText}` : ""}`;
  return sendEmail({ to: r.email, subject: `${title} · ${r.reference}`, html, text, replyTo: contact.email });
}

/** Reminder a day or two before the payment deadline. */
export async function sendPaymentReminder(r: Registration, amountDue: string) {
  if (!r.paymentDeadline) return { ok: false, skipped: true } as const;
  const link = statusUrl(r.reference);
  const deadline = lagosDate(r.paymentDeadline);
  const wa = whatsappLink(`Assalamu alaikum. My registration reference is ${r.reference}. I have a question about payment.`);
  const html = emailLayout(
    "A reminder about your payment",
    `${p(`Assalamu alaikum ${escapeHtml(firstName(r.fullName))},`)}
${p(`Your place on ${retreat.name} is held until <strong>${deadline}</strong>. To keep it, please pay <strong>${amountDue}</strong> by then, by card or bank transfer.`)}
${button(link, "Pay now")}
${p(`If you have already paid by transfer, please tell us on your registration page or on <a href="${wa}" style="color:#5e0b15">WhatsApp</a> so we can match it.`)}
${p(`Your reference: <strong>${r.reference}</strong>`)}`,
  );
  const text = `Assalamu alaikum ${firstName(r.fullName)},

Your place on ${retreat.name} is held until ${deadline}. To keep it, please pay ${amountDue} by then, by card or bank transfer: ${link}

If you have already paid by transfer, tell us on your registration page or on WhatsApp so we can match it.
Your reference: ${r.reference}`;
  return sendEmail({ to: r.email, subject: `Payment reminder · ${r.reference}`, html, text, replyTo: contact.email });
}

/** Short notice to the team about money in. `attention` is set when they need to act. */
export async function sendTeamPaymentNotice(subject: string, lines: string[], attention?: string | null) {
  const to = process.env.NOTIFY_EMAIL;
  if (!to) return { ok: false, skipped: true } as const;
  const all = attention ? [`<strong>Needs your attention:</strong> ${escapeHtml(attention)}`, ...lines.map(escapeHtml)] : lines.map(escapeHtml);
  const html = emailLayout(subject, `${all.map((l) => `<p style="font-size:15px;line-height:1.6">${l}</p>`).join("\n")}
<p style="font-size:14px;color:#6e4b34">Details are in the admin dashboard.</p>`);
  const text = [attention ? `Needs your attention: ${attention}` : "", ...lines].filter(Boolean).join("\n");
  return sendEmail({ to: to.split(",").map((s) => s.trim()), subject: attention ? `Action needed · ${subject}` : subject, html, text });
}

/** Sent when the team moves a registration to "awaiting payment" (e.g. from interest or the waiting list). */
export async function sendPaymentRequest(r: Registration, plan: Amounts) {
  if (!r.paymentDeadline) return { ok: false, skipped: true } as const;
  const amountDue = formatNaira(plan.confirmKobo - plan.paidKobo);
  const early =
    plan.earlyBirdLeftKobo !== null
      ? ` Or pay ${formatNaira(plan.earlyBirdLeftKobo)} in full by ${earlyBirdDate} for the early bird price.`
      : "";
  const link = statusUrl(r.reference);
  const deadline = lagosDate(r.paymentDeadline);
  const html = emailLayout(
    "Your place is ready to secure",
    `${p(`Assalamu alaikum ${escapeHtml(firstName(r.fullName))},`)}
${p(`A place on ${retreat.name} is now held for you until <strong>${deadline}</strong>. To secure it, please pay the deposit of <strong>${amountDue}</strong> by then, by card or bank transfer.${early}`)}
${button(link, "Pay and secure your place")}
${p(`Your reference: <strong>${r.reference}</strong>. Please use it as the narration if you pay by transfer.`)}
<p style="font-size:15px;line-height:1.6;color:#6e4b34">${retreat.name} · ${retreat.dates} · ${retreat.cities}</p>`,
  );
  const text = `Assalamu alaikum ${firstName(r.fullName)},

A place on ${retreat.name} is now held for you until ${deadline}. To secure it, please pay the deposit of ${amountDue} by then, by card or bank transfer: ${link}${early}

Your reference: ${r.reference}. Please use it as the narration if you pay by transfer.`;
  return sendEmail({ to: r.email, subject: `Secure your place · ${r.reference}`, html, text, replyTo: contact.email });
}
