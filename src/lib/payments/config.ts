import "server-only";
import { retreatFlags } from "@/content/retreat";

/**
 * Payment settings come from the environment, so the client's team can change them
 * without rebuilding the site. See .env.example.
 */

export type RegistrationMode = "interest" | "payments";

export function registrationMode(): RegistrationMode {
  const v = process.env.REGISTRATION_MODE;
  return v === "payments" || v === "interest" ? v : retreatFlags.registrationMode;
}

function naira(name: string) {
  const n = Number(process.env[name]?.replace(/[,\s₦]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

/** Package price and optional deposit, per person, in naira. */
export function pricing() {
  const price = naira("RETREAT_PRICE_NGN");
  const deposit = naira("RETREAT_DEPOSIT_NGN");
  return { price, deposit: deposit && price && deposit < price ? deposit : null };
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

/** Payments can be taken only in payments mode with a price set. */
export function paymentsOpen() {
  return registrationMode() === "payments" && pricing().price !== null;
}

export function siteUrl() {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function formatNaira(kobo: number) {
  const n = kobo / 100;
  return `₦${n.toLocaleString("en-NG", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}
