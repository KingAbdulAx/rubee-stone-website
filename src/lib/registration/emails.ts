import "server-only";
import { contact, whatsappLink } from "@/content/site";
import { retreat } from "@/content/retreat";
import type { Registration } from "@/lib/db/schema";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/email";

function siteUrl() {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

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
      ? "Your place is held until your payment deadline. Payment details are on your registration page."
      : "Thank you for registering your interest. Our team will contact you on WhatsApp or by phone with the next steps, including payment details once the package is confirmed.";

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
