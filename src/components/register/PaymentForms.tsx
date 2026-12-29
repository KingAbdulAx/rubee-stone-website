"use client";

import { useActionState, useId } from "react";
import { claimTransferAction, startCardPayment, type PayFormState } from "@/app/beyond-the-sacred-days/register/payment-actions";

const btn =
  "eyebrow inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-center transition-colors disabled:opacity-60";
const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink outline-none transition-colors focus:border-primary";

export function CardPayForm({
  reference,
  options,
}: {
  reference: string;
  options: { key: string; label: string; amount: string }[];
}) {
  const [state, action, pending] = useActionState<PayFormState, FormData>(startCardPayment, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="reference" value={reference} />
      {options.map((o, i) => (
        <button
          key={o.key}
          type="submit"
          name="option"
          value={o.key}
          disabled={pending}
          className={`${btn} ${i === 0 ? "bg-primary text-on-primary hover:bg-primary-hover" : "border border-current text-primary hover:bg-primary hover:text-on-primary"}`}
        >
          {o.label} · {o.amount}
        </button>
      ))}
      {pending && <p className="text-center text-sm text-muted">Opening secure checkout…</p>}
      {state?.error && (
        <p role="alert" className="text-center text-sm text-ruby">
          {state.error}
        </p>
      )}
      <p className="text-center text-xs text-muted">Card, bank and USSD payments are handled securely by Paystack.</p>
    </form>
  );
}

/** Pay part of the balance by card. Its own form, so pressing Enter pays the typed amount and nothing else. */
export function InstalmentForm({ reference, min, max }: { reference: string; min: string; max: string }) {
  const [state, action, pending] = useActionState<PayFormState, FormData>(startCardPayment, undefined);
  const id = useId();
  return (
    <form action={action} className="mt-5 space-y-3 border-t border-line pt-5">
      <input type="hidden" name="reference" value={reference} />
      <input type="hidden" name="option" value="instalment" />
      <div>
        <label htmlFor={`${id}-amount`} className="block text-sm font-medium text-ink">
          Or pay an instalment (₦)
        </label>
        <input
          id={`${id}-amount`}
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          required
          defaultValue={state?.values?.amount}
          placeholder="e.g. 500,000"
          aria-describedby={`${id}-range`}
          className={`${inputCls} mt-1.5`}
        />
        <p id={`${id}-range`} className="mt-1.5 text-xs text-muted">
          Any amount from {min} to {max}.
        </p>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-ruby">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${btn} border border-current text-primary hover:bg-primary hover:text-on-primary`}>
        {pending ? "Opening secure checkout…" : "Pay this amount"}
      </button>
    </form>
  );
}

export function TransferClaimForm({ reference, suggestedAmount }: { reference: string; suggestedAmount: number }) {
  const [state, action, pending] = useActionState<PayFormState, FormData>(claimTransferAction, undefined);
  const id = useId();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  const v = state?.values ?? {};

  if (state?.ok) {
    return (
      <p role="status" className="rounded-2xl bg-surface px-5 py-4 text-ink">
        {state.ok}
      </p>
    );
  }
  return (
    <form action={action} className="space-y-4 text-left">
      <input type="hidden" name="reference" value={reference} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-amount`} className="block text-sm font-medium text-ink">
            Amount sent (₦)
          </label>
          <input id={`${id}-amount`} name="amount" inputMode="decimal" required defaultValue={v.amount ?? (suggestedAmount || "")} className={`${inputCls} mt-1.5`} />
        </div>
        <div>
          <label htmlFor={`${id}-date`} className="block text-sm font-medium text-ink">
            Date sent
          </label>
          <input id={`${id}-date`} name="paidOn" type="date" required max={today} defaultValue={v.paidOn ?? today} className={`${inputCls} mt-1.5`} />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-payer`} className="block text-sm font-medium text-ink">
          Name on the account you sent from
        </label>
        <input id={`${id}-payer`} name="payerName" required maxLength={120} autoComplete="name" defaultValue={v.payerName} className={`${inputCls} mt-1.5`} />
      </div>
      <div>
        <label htmlFor={`${id}-note`} className="block text-sm font-medium text-ink">
          Anything else? <span className="text-muted">(optional)</span>
        </label>
        <input id={`${id}-note`} name="note" maxLength={300} defaultValue={v.note} placeholder="e.g. the bank you sent from" className={`${inputCls} mt-1.5`} />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-ruby">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${btn} border border-current text-primary hover:bg-primary hover:text-on-primary`}>
        {pending ? "Sending…" : "I’ve made the transfer"}
      </button>
    </form>
  );
}
