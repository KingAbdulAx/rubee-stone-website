"use client";

import { useActionState } from "react";
import { saveNote, updateState } from "@/app/admin/actions";
import { field, label, primaryButton } from "./styles";

export function Message({ state }: { state: { error?: string; ok?: string } | undefined }) {
  if (state?.error)
    return (
      <p role="alert" className="text-sm text-ruby">
        {state.error}
      </p>
    );
  if (state?.ok)
    return (
      <p role="status" className="text-sm text-emerald-800">
        {state.ok}
      </p>
    );
  return null;
}

export function StateForm({ reference, options }: { reference: string; options: { value: string; label: string }[] }) {
  const [state, action, pending] = useActionState(updateState, undefined);

  if (options.length === 0) return <p className="text-sm text-muted">No changes available from this state.</p>;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="reference" value={reference} />
      <div>
        <label htmlFor="to" className={label}>
          Move to
        </label>
        <select id="to" name="to" required defaultValue="" className={field}>
          <option value="" disabled>
            Choose…
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="state-note" className={label}>
          Reason (optional)
        </label>
        <textarea id="state-note" name="note" rows={2} maxLength={1000} className={field} />
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="allowOverCapacity" className="mt-1" />
        <span>Allow over capacity</span>
      </label>
      <Message state={state} />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Saving…" : "Update state"}
      </button>
    </form>
  );
}

export function NoteForm({ reference }: { reference: string }) {
  const [state, action, pending] = useActionState(saveNote, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="reference" value={reference} />
      <div>
        <label htmlFor="note" className="sr-only">
          Note
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={2000}
          required
          placeholder="Calls, payments seen, anything the team should know"
          className={field}
        />
      </div>
      <Message state={state} />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Saving…" : "Add note"}
      </button>
    </form>
  );
}
