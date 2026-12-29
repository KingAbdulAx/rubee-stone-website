"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type ReactNode } from "react";
import { submitRegistration } from "@/app/beyond-the-sacred-days/register/actions";
import { routes } from "@/content/site";
import { fieldErrors, registrationSchema, stepOrder, stepSchemas, type StepKey } from "@/lib/registration/validation";

type Values = {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  umrahExperience: "" | "first" | "returning";
  ageConfirmed: boolean;
  partySize: string;
  companions: string;
  roomingPreference: string;
  emergencyName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  accessibilityNeeds: string;
  dietaryNeeds: string;
  healthConsent: boolean;
  consentInterest: boolean;
  consentTerms: boolean;
  consentPrivacy: boolean;
  consentUpdates: boolean;
};

const empty: Values = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  umrahExperience: "",
  ageConfirmed: false,
  partySize: "1",
  companions: "",
  roomingPreference: "",
  emergencyName: "",
  emergencyRelationship: "",
  emergencyPhone: "",
  accessibilityNeeds: "",
  dietaryNeeds: "",
  healthConsent: false,
  consentInterest: false,
  consentTerms: false,
  consentPrivacy: false,
  consentUpdates: false,
};

const stepTitles: Record<StepKey, string> = {
  about: "About you",
  group: "Who’s travelling",
  emergency: "Emergency contact",
  needs: "Your comfort",
  consent: "Review and confirm",
};

function validateStep(step: StepKey, v: Values) {
  const res = stepSchemas[step].safeParse(v);
  const errors = res.success ? {} : fieldErrors(res.error);
  if (step === "group" && Number(v.partySize) > 1 && !v.companions.trim()) {
    errors.companions = "Please list the names of the others travelling with you, as on their passports.";
  }
  if (step === "needs" && (v.accessibilityNeeds.trim() || v.dietaryNeeds.trim()) && !v.healthConsent) {
    errors.healthConsent = "Please tick the box so we can use this information to care for you.";
  }
  return errors;
}

export function RegisterForm({ mode }: { mode: "interest" | "payments" }) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(empty);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState("");
  const [pending, startTransition] = useTransition();
  const current = stepOrder[step];
  const last = step === stepOrder.length - 1;

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const { [key]: _removed, ...rest } = e;
      void _removed;
      return rest;
    });
  };

  const goNext = () => {
    const e = validateStep(current, values);
    setErrors(e);
    if (Object.keys(e).length) return;
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  };

  const submit = () => {
    const e = validateStep("consent", values);
    if (Object.keys(e).length) return setErrors(e);
    const full = registrationSchema.safeParse(values);
    if (!full.success) {
      const all = fieldErrors(full.error);
      setErrors(all);
      const firstBad = stepOrder.findIndex((k) => Object.keys(stepSchemas[k].shape).some((f) => all[f]));
      if (firstBad >= 0) setStep(firstBad);
      return;
    }
    startTransition(async () => {
      const res = await submitRegistration(values, honeypot);
      if (res.ok) {
        setValues(empty);
        setStep(0);
        router.push(`${routes.retreatRegister}/${res.reference}`);
      } else {
        setErrors(res.errors);
      }
    });
  };

  return (
    <div className="rounded-3xl border border-line bg-bg p-6 shadow-sm sm:p-10">
      <ol className="flex flex-wrap gap-2" aria-label="Progress">
        {stepOrder.map((k, i) => (
          <li
            key={k}
            aria-current={i === step ? "step" : undefined}
            className={`eyebrow rounded-full px-3 py-1.5 text-[0.65rem] ${
              i === step ? "bg-primary text-on-primary" : i < step ? "bg-surface text-primary" : "bg-surface/60 text-muted"
            }`}
          >
            {i + 1}. {stepTitles[k]}
          </li>
        ))}
      </ol>

      <h2 className="mt-8 font-serif text-3xl text-primary">{stepTitles[current]}</h2>
      {errors.form && (
        <p role="alert" className="mt-4 rounded-xl bg-ruby/10 px-4 py-3 text-ruby">
          {errors.form}
        </p>
      )}

      <form
        className="mt-6 space-y-6"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (last) submit();
          else goNext();
        }}
      >
        {/* Hidden from people; bots tend to fill it. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>

        {current === "about" && (
          <>
            <TextField label="Full name (as on your passport)" name="fullName" value={values.fullName} onChange={(v) => set("fullName", v)} error={errors.fullName} autoComplete="name" />
            <div className="grid gap-6 sm:grid-cols-2">
              <TextField label="Phone (WhatsApp)" name="phone" type="tel" value={values.phone} onChange={(v) => set("phone", v)} error={errors.phone} autoComplete="tel" placeholder="0801 234 5678" />
              <TextField label="Email" name="email" type="email" value={values.email} onChange={(v) => set("email", v)} error={errors.email} autoComplete="email" />
            </div>
            <TextField label="City or state" name="city" optional value={values.city} onChange={(v) => set("city", v)} error={errors.city} autoComplete="address-level2" />
            <RadioGroup
              label="Is this your first Umrah?"
              name="umrahExperience"
              value={values.umrahExperience}
              onChange={(v) => set("umrahExperience", v as Values["umrahExperience"])}
              error={errors.umrahExperience}
              options={[
                { value: "first", label: "Yes, my first Umrah" },
                { value: "returning", label: "No, I have been before" },
              ]}
            />
            <CheckField name="ageConfirmed" checked={values.ageConfirmed} onChange={(v) => set("ageConfirmed", v)} error={errors.ageConfirmed}>
              I confirm I am a woman aged 18 or over.
            </CheckField>
          </>
        )}

        {current === "group" && (
          <>
            <SelectField
              label="How many people are you registering, including yourself?"
              name="partySize"
              value={values.partySize}
              onChange={(v) => set("partySize", v)}
              error={errors.partySize}
              options={["1", "2", "3", "4", "5", "6"]}
              hint="Each person must be a woman aged 18 or over."
            />
            {Number(values.partySize) > 1 && (
              <TextArea
                label="The others travelling with you"
                hint="Each person’s name as on their passport, and their email if you have it. One person per line."
                name="companions"
                value={values.companions}
                onChange={(v) => set("companions", v)}
                error={errors.companions}
                rows={3}
              />
            )}
            <TextArea
              label="Rooming preference"
              name="roomingPreference"
              optional
              hint="Anyone you would like to share a room with. Room sharing is arranged by the team."
              value={values.roomingPreference}
              onChange={(v) => set("roomingPreference", v)}
              error={errors.roomingPreference}
              rows={2}
            />
          </>
        )}

        {current === "emergency" && (
          <>
            <p className="text-muted">Optional, but it helps us look after you while you are away.</p>
            <TextField label="Name" name="emergencyName" optional value={values.emergencyName} onChange={(v) => set("emergencyName", v)} error={errors.emergencyName} />
            <div className="grid gap-6 sm:grid-cols-2">
              <TextField label="Relationship to you" name="emergencyRelationship" optional value={values.emergencyRelationship} onChange={(v) => set("emergencyRelationship", v)} error={errors.emergencyRelationship} />
              <TextField label="Phone" name="emergencyPhone" type="tel" optional value={values.emergencyPhone} onChange={(v) => set("emergencyPhone", v)} error={errors.emergencyPhone} />
            </div>
          </>
        )}

        {current === "needs" && (
          <>
            <p className="text-muted">
              Optional. Tell us anything that helps us make the journey comfortable for you. You can register without
              filling this in.
            </p>
            <TextArea label="Accessibility or mobility needs" name="accessibilityNeeds" optional value={values.accessibilityNeeds} onChange={(v) => set("accessibilityNeeds", v)} error={errors.accessibilityNeeds} rows={3} />
            <TextArea label="Dietary needs" name="dietaryNeeds" optional value={values.dietaryNeeds} onChange={(v) => set("dietaryNeeds", v)} error={errors.dietaryNeeds} rows={2} />
            {(values.accessibilityNeeds.trim() || values.dietaryNeeds.trim()) && (
              <CheckField name="healthConsent" checked={values.healthConsent} onChange={(v) => set("healthConsent", v)} error={errors.healthConsent}>
                I agree that Rubee-Stone Voyages may use this information to arrange my care during the retreat. Only
                the team and facilitator who need it will see it.
              </CheckField>
            )}
          </>
        )}

        {current === "consent" && (
          <>
            <Summary values={values} onEdit={(i) => setStep(i)} />
            <CheckField name="consentInterest" checked={values.consentInterest} onChange={(v) => set("consentInterest", v)} error={errors.consentInterest}>
              {mode === "payments"
                ? "I understand that my place is held until my payment deadline, and confirmed once my deposit or full payment is received."
                : "I understand that the team will contact me about payment, and that my place is confirmed once my deposit or full payment is received."}
            </CheckField>
            <CheckField name="consentTerms" checked={values.consentTerms} onChange={(v) => set("consentTerms", v)} error={errors.consentTerms}>
              I agree to the{" "}
              <Link href={routes.retreatTerms} target="_blank" className="text-primary underline">
                booking terms and cancellation policy
              </Link>
              .
            </CheckField>
            <CheckField name="consentPrivacy" checked={values.consentPrivacy} onChange={(v) => set("consentPrivacy", v)} error={errors.consentPrivacy}>
              I have read the{" "}
              <Link href={routes.privacy} target="_blank" className="text-primary underline">
                privacy notice
              </Link>{" "}
              and agree to my details being used to arrange my retreat.
            </CheckField>
            <CheckField name="consentUpdates" checked={values.consentUpdates} onChange={(v) => set("consentUpdates", v)}>
              Optional: send me updates about this retreat and future trips by WhatsApp or email.
            </CheckField>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          {step > 0 ? (
            <button type="button" onClick={goBack} className="eyebrow rounded-full px-5 py-3 text-muted hover:text-primary">
              ← Back
            </button>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={pending}
            className="eyebrow rounded-full bg-primary px-7 py-4 text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {last ? (pending ? "Sending…" : mode === "payments" ? "Continue to payment" : "Submit registration") : "Continue"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Summary({ values, onEdit }: { values: Values; onEdit: (step: number) => void }) {
  const rows: [string, string, number][] = [
    ["Name", values.fullName, 0],
    ["Phone", values.phone, 0],
    ["Email", values.email, 0],
    ["First Umrah", values.umrahExperience === "first" ? "Yes" : "No, returning", 0],
    ["People", values.partySize, 1],
    ...(Number(values.partySize) > 1 ? ([["Travelling with", values.companions, 1]] as [string, string, number][]) : []),
    ["Emergency contact", [values.emergencyName, values.emergencyPhone].filter(Boolean).join(", ") || "Not given", 2],
    ["Needs", values.accessibilityNeeds || values.dietaryNeeds ? "Shared" : "None given", 3],
  ];
  return (
    <dl className="divide-y divide-line rounded-2xl bg-surface/60 px-5">
      {rows.map(([k, v, s]) => (
        <div key={k} className="flex items-start justify-between gap-4 py-3">
          <dt className="eyebrow pt-1 text-[0.65rem] text-accent">{k}</dt>
          <dd className="flex-1 text-right text-ink">
            <span className="break-words">{v}</span>
            <button type="button" onClick={() => onEdit(s)} className="ml-3 text-sm text-primary underline">
              Edit
            </button>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function FieldShell({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium text-ink">
        {label} {optional && <span className="text-sm text-muted">(optional)</span>}
      </label>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-ruby">
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink outline-none transition-colors focus:border-primary aria-[invalid=true]:border-ruby";

function TextField(props: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  optional?: boolean;
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={props.label} optional={props.optional} hint={props.hint} error={props.error}>
      <input
        id={id}
        name={props.name}
        type={props.type ?? "text"}
        value={props.value}
        placeholder={props.placeholder}
        autoComplete={props.autoComplete}
        onChange={(e) => props.onChange(e.target.value)}
        aria-invalid={Boolean(props.error)}
        aria-describedby={props.error ? `${id}-error` : undefined}
        className={inputCls}
      />
    </FieldShell>
  );
}

function TextArea(props: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  optional?: boolean;
  hint?: string;
  rows?: number;
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={props.label} optional={props.optional} hint={props.hint} error={props.error}>
      <textarea
        id={id}
        name={props.name}
        rows={props.rows ?? 3}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        aria-invalid={Boolean(props.error)}
        aria-describedby={props.error ? `${id}-error` : undefined}
        className={inputCls}
      />
    </FieldShell>
  );
}

function SelectField(props: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  error?: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={props.label} hint={props.hint} error={props.error}>
      <select id={id} name={props.name} value={props.value} onChange={(e) => props.onChange(e.target.value)} className={`${inputCls} max-w-40`}>
        {props.options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

function RadioGroup(props: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  error?: string;
}) {
  return (
    <fieldset>
      <legend className="font-medium text-ink">{props.label}</legend>
      <div className="mt-3 flex flex-wrap gap-3">
        {props.options.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
              props.value === o.value ? "border-primary bg-surface/60" : "border-line bg-white"
            }`}
          >
            <input
              type="radio"
              name={props.name}
              value={o.value}
              checked={props.value === o.value}
              onChange={() => props.onChange(o.value)}
              className="accent-[var(--primary)]"
            />
            {o.label}
          </label>
        ))}
      </div>
      {props.error && <p className="mt-2 text-sm text-ruby">{props.error}</p>}
    </fieldset>
  );
}

function CheckField({
  name,
  checked,
  onChange,
  error,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 leading-relaxed text-ink">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={Boolean(error)}
          className="mt-1.5 h-4 w-4 shrink-0 accent-[var(--primary)]"
        />
        <span>{children}</span>
      </label>
      {error && <p className="mt-2 pl-7 text-sm text-ruby">{error}</p>}
    </div>
  );
}
