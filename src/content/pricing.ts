/**
 * Package price and payment plan, per person, in naira.
 * The website, the card checkout and the payment records all read from here, so they can't disagree.
 */
export const pricing = {
  standard: 2_850_000,
  earlyBird: 2_650_000,
  /** Last day (Nigerian time) to pay in full at the early bird price. */
  earlyBirdUntil: "2027-01-31",
  deposit: 1_000_000,
  /** Last day (Nigerian time) to finish paying the balance. */
  balanceDue: "2027-02-28",
  /** Smallest instalment that can be paid by card, for the whole registration. */
  minInstalment: 50_000,
} as const;

/** The last moment of a day in Nigeria (UTC+1, no daylight saving). */
function endOfDay(date: string) {
  return new Date(`${date}T23:59:59.999+01:00`);
}

export const earlyBirdEnds = endOfDay(pricing.earlyBirdUntil);
export const balanceDueEnds = endOfDay(pricing.balanceDue);

export function earlyBirdOpen(now: Date = new Date()) {
  return now.getTime() <= earlyBirdEnds.getTime();
}

export function naira(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

function longDate(date: string) {
  return endOfDay(date).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export const earlyBirdDate = longDate(pricing.earlyBirdUntil);
export const balanceDueDate = longDate(pricing.balanceDue);
export const earlyBirdSaving = pricing.standard - pricing.earlyBird;
