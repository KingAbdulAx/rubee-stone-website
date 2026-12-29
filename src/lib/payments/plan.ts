import { balanceDueEnds, earlyBirdEnds, earlyBirdOpen, pricing } from "@/content/pricing";

/**
 * The payment plan, worked out from what has been paid and when. Amounts are in kobo, for the whole party.
 * - Early bird: paid in full (at the early bird price) by the early bird date, however many payments it took.
 * - Otherwise the standard price: the deposit confirms the place and the balance can be paid in instalments.
 */
export type Amounts = {
  /** Total to pay: the early bird price once it has been earned, otherwise the standard price. */
  dueKobo: number;
  depositKobo: number;
  /** What must be paid for the place to be confirmed. */
  confirmKobo: number;
  paidKobo: number;
  balanceKobo: number;
  earlyBirdEarned: boolean;
  /** Still to pay to get the early bird price. Null once it is earned or the date has passed. */
  earlyBirdLeftKobo: number | null;
};

/** A payment started just before midnight on the last day still counts. */
export const earlyBirdCutoff = new Date(earlyBirdEnds.getTime() + 60 * 60_000);

export function planAmounts(partySize: number, paidKobo: number, paidByCutoffKobo: number, now = new Date()): Amounts {
  const standard = pricing.standard * 100 * partySize;
  const early = pricing.earlyBird * 100 * partySize;
  const depositKobo = pricing.deposit * 100 * partySize;
  const earlyBirdEarned = paidByCutoffKobo >= early;
  const dueKobo = earlyBirdEarned ? early : standard;
  return {
    dueKobo,
    depositKobo,
    confirmKobo: depositKobo,
    paidKobo,
    balanceKobo: Math.max(0, dueKobo - paidKobo),
    earlyBirdEarned,
    earlyBirdLeftKobo: !earlyBirdEarned && earlyBirdOpen(now) ? early - paidKobo : null,
  };
}

/** The most that can usefully be paid now: enough to finish at the early bird price while it is open. */
export function payoffKobo(a: Amounts) {
  return a.earlyBirdLeftKobo ?? a.balanceKobo;
}

export type PayOption = { key: "early" | "full" | "deposit" | "balance"; label: string; amountKobo: number };

export function planOptions(a: Amounts, now = new Date()): PayOption[] {
  if (a.balanceKobo <= 0) return [];
  const inFull: PayOption =
    a.earlyBirdLeftKobo !== null
      ? { key: "early", label: a.paidKobo ? "Finish at the early bird price" : "Early bird: pay in full", amountKobo: a.earlyBirdLeftKobo }
      : { key: a.paidKobo ? "balance" : "full", label: a.paidKobo ? "Pay the balance" : "Pay in full", amountKobo: a.balanceKobo };
  const depositLeft = a.depositKobo - a.paidKobo;
  // After the balance date there is no time left for instalments, so only full payment is offered.
  if (depositLeft <= 0 || now > balanceDueEnds) return [inFull];
  return [inFull, { key: "deposit", label: a.paidKobo ? "Pay the rest of the deposit" : "Pay the deposit", amountKobo: depositLeft }];
}

/** Smallest and largest card instalment, or null when instalments don't apply (nothing paid yet, or nothing left). */
export function instalmentRange(a: Amounts) {
  const max = payoffKobo(a);
  if (a.paidKobo <= 0 || a.balanceKobo <= 0 || max <= 0) return null;
  return { minKobo: Math.min(pricing.minInstalment * 100, max), maxKobo: max };
}
