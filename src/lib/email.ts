import "server-only";

/**
 * Sends email through Resend's HTTP API.
 * Needs RESEND_API_KEY and EMAIL_FROM (an address on a domain verified in Resend).
 * Without them, emails are skipped and logged, so local development works without keys.
 */
export async function sendEmail({
  to,
  subject,
  html,
  text,
  replyTo,
}: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`[email] skipped (RESEND_API_KEY or EMAIL_FROM not set): ${subject}`);
    return { ok: false, skipped: true } as const;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, html, text, reply_to: replyTo }),
    });
    if (!res.ok) {
      console.error(`[email] failed (${res.status}): ${await res.text()}`);
      return { ok: false, skipped: false } as const;
    }
    return { ok: true, skipped: false } as const;
  } catch (err) {
    console.error("[email] error", err);
    return { ok: false, skipped: false } as const;
  }
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** A simple branded email wrapper (table layout for email clients). */
export function emailLayout(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;background:#faf4ec;font-family:Arial,Helvetica,sans-serif;color:#2a1a17">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf4ec;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#5e0b15;padding:24px 28px;color:#e2c07f;font-family:Georgia,serif;font-size:22px">Beyond the Sacred Days</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:24px;color:#5e0b15">${title}</h1>
${bodyHtml}
</td></tr>
<tr><td style="background:#eadbc8;padding:16px 28px;font-size:12px;color:#6e4b34">Rubee-Stone Voyages Limited · Suite 2, first floor, Dantata Plaza, Independence Way, Kaduna · 0812 098 1685</td></tr>
</table></td></tr></table></body></html>`;
}
