"use client";

import { useId } from "react";
import { matchPaymentAction, recordTransferAction, reviewTransfer } from "@/app/admin/actions";
import { Message } from "./RegistrationForms";
import { useFlashAction } from "./Flash";
import { field, label, primaryButton, secondaryButton } from "./styles";

function today() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
}

/** Confirm (correcting the amount or date if needed) or reject a transfer the registrant told us about. */
export function ReviewTransferForm({ paymentId, amount, paidOn }: { paymentId: number; amount: number; paidOn: string }) {
  const [state, action, pending, flashed] = useFlashAction(reviewTransfer);
  const id = useId();
  const v = state?.values ?? {};
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="paymentId" value={paymentId} />
      <div>
        <label htmlFor={`${id}-amount`} className={label}>
          Amount received (₦)
        </label>
        <input id={`${id}-amount`} name="amount" inputMode="decimal" defaultValue={v.amount ?? amount} className={field} />
      </div>
      <div>
        <label htmlFor={`${id}-date`} className={label}>
          Date on the bank statement
        </label>
        <input id={`${id}-date`} name="paidOn" type="date" defaultValue={v.paidOn ?? paidOn} className={field} />
        <p className="mt-1 text-xs text-muted">This decides whether the early bird price applies.</p>
      </div>
      <div>
        <label htmlFor={`${id}-note`} className={label}>
          Note (optional)
        </label>
        <input id={`${id}-note`} name="note" maxLength={500} defaultValue={v.note} placeholder="e.g. seen on statement 12 Jan" className={field} />
      </div>
      {!flashed && <Message state={state} />}
      <div className="flex flex-wrap gap-2">
        <button type="submit" name="decision" value="confirm" disabled={pending} className={primaryButton}>
          Received
        </button>
        <button type="submit" name="decision" value="reject" disabled={pending} className={secondaryButton}>
          Not received
        </button>
      </div>
    </form>
  );
}

/** Record a transfer seen on the bank statement. With a fixed reference it is tied to that registration. */
export function RecordTransferForm({ reference }: { reference?: string }) {
  const [state, action, pending, flashed] = useFlashAction(recordTransferAction);
  const id = useId();
  const v = state?.values ?? {};
  return (
    <form action={action} className="space-y-3">
      {reference ? (
        <input type="hidden" name="reference" value={reference} />
      ) : (
        <div>
          <label htmlFor={`${id}-ref`} className={label}>
            Registration reference (leave blank if unknown)
          </label>
          <input id={`${id}-ref`} name="reference" defaultValue={v.reference} placeholder="BTSD-…" autoCapitalize="characters" className={field} />
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-amount`} className={label}>
            Amount (₦)
          </label>
          <input id={`${id}-amount`} name="amount" inputMode="decimal" required defaultValue={v.amount} className={field} />
        </div>
        <div>
          <label htmlFor={`${id}-date`} className={label}>
            Date received
          </label>
          <input id={`${id}-date`} name="paidOn" type="date" required defaultValue={v.paidOn ?? today()} className={field} />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-payer`} className={label}>
          Payer name (as on the statement)
        </label>
        <input id={`${id}-payer`} name="payerName" required maxLength={120} defaultValue={v.payerName} className={field} />
      </div>
      <div>
        <label htmlFor={`${id}-narr`} className={label}>
          Narration (optional)
        </label>
        <input id={`${id}-narr`} name="narration" maxLength={300} defaultValue={v.narration} className={field} />
      </div>
      {!flashed && <Message state={state} />}
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Saving…" : "Record transfer"}
      </button>
    </form>
  );
}

export function MatchPaymentForm({ paymentId }: { paymentId: number }) {
  const [state, action, pending, flashed] = useFlashAction(matchPaymentAction);
  const id = useId();
  const v = state?.values ?? {};
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="paymentId" value={paymentId} />
      <div className="min-w-0 flex-1">
        <label htmlFor={`${id}-ref`} className="sr-only">
          Registration reference
        </label>
        <input id={`${id}-ref`} name="reference" required defaultValue={v.reference} placeholder="BTSD-…" autoCapitalize="characters" className={field} />
      </div>
      <button type="submit" disabled={pending} className={secondaryButton}>
        Match
      </button>
      <div className="basis-full">
        {!flashed && <Message state={state} />}
      </div>
    </form>
  );
}
