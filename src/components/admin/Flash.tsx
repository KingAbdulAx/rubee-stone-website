"use client";

import { createContext, useActionState, useContext, useState, type ReactNode } from "react";
import type { FormState } from "@/app/admin/actions";
import { Message } from "./RegistrationForms";

const FlashContext = createContext<((s: FormState) => void) | null>(null);

/**
 * Shows the result of a payment action at the top of the page. Forms for items that leave
 * their list once handled (a checked transfer, a matched payment) would otherwise take their
 * message with them.
 */
export function FlashProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FormState>(undefined);
  return (
    <FlashContext value={setState}>
      {(state?.ok || state?.error) && (
        <div className="sticky top-3 z-20 mb-4 flex items-start justify-between gap-4 rounded-2xl border border-line bg-white px-5 py-3 shadow-md">
          <Message state={state} />
          <button type="button" onClick={() => setState(undefined)} className="text-sm font-semibold text-primary">
            Dismiss
          </button>
        </div>
      )}
      {children}
    </FlashContext>
  );
}

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/**
 * useActionState that also sends the result to the page message, from inside the action, so it
 * still arrives when the form itself disappears in the same update. `flashed` is true when the
 * page shows messages, so the form needn't show its own.
 */
export function useFlashAction(fn: Action) {
  const flash = useContext(FlashContext);
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, formData) => {
    const result = await fn(prev, formData);
    if (flash && (result?.ok || result?.error)) flash({ ok: result.ok, error: result.error });
    return result;
  }, undefined);
  return [state, action, pending, flash !== null] as const;
}
