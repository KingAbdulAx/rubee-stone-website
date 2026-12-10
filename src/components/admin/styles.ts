export const label = "mb-1.5 block text-sm font-semibold text-ink";
export const field =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none";
export const primaryButton =
  "inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60";
export const secondaryButton =
  "inline-flex items-center justify-center rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary";

export const stateBadge: Record<string, string> = {
  received: "bg-sand text-warm-brown",
  pending_payment: "bg-gold-light/50 text-warm-brown",
  confirmed: "bg-emerald-100 text-emerald-900",
  failed: "bg-ruby/10 text-ruby",
  unmatched: "bg-ruby/10 text-ruby",
  waitlisted: "bg-rose-sand/60 text-maroon",
  cancelled: "bg-ink/10 text-ink/70",
};
