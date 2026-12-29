import "server-only";
import { defaultRegistrationMode } from "@/content/retreat";

/** Payment settings come from the environment (see .env.example). Prices are in src/content/pricing.ts. */

export type RegistrationMode = "interest" | "payments";

export function registrationMode(): RegistrationMode {
  const v = process.env.REGISTRATION_MODE;
  return v === "payments" || v === "interest" ? v : defaultRegistrationMode;
}

export function bankDetails() {
  const bankName = process.env.BANK_NAME?.trim();
  const accountName = process.env.BANK_ACCOUNT_NAME?.trim();
  const accountNumber = process.env.BANK_ACCOUNT_NUMBER?.replace(/\s/g, "");
  return bankName && accountName && accountNumber ? { bankName, accountName, accountNumber } : null;
}

export function paystackSecret() {
  return process.env.PAYSTACK_SECRET_KEY?.trim() || null;
}

/** Overridable only so tests can point at a stand-in server. */
export function paystackApiBase() {
  return (process.env.PAYSTACK_API_BASE || "https://api.paystack.co").replace(/\/$/, "");
}

export function paymentsOpen() {
  return registrationMode() === "payments";
}

export function siteUrl() {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function formatNaira(kobo: number) {
  const n = kobo / 100;
  return `₦${n.toLocaleString("en-NG", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}
