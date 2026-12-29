import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Please keep this under ${max} characters.` })
    .optional()
    .transform((v) => (v ? v : undefined));

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{7,20}$/, { error: "Please enter a valid phone number." });

/** Fields for each step of the form, so each step can be checked on its own. */
export const stepSchemas = {
  about: z.object({
    fullName: z
      .string()
      .trim()
      .min(3, { error: "Please enter your full name as it appears on your passport." })
      .max(120),
    phone,
    email: z.email({ error: "Please enter a valid email address." }),
    city: optionalText(80),
    umrahExperience: z.enum(["first", "returning"], { error: "Please choose one." }),
    ageConfirmed: z.literal(true, { error: "This retreat is for women aged 18 and over." }),
  }),
  group: z.object({
    partySize: z.coerce
      .number({ error: "Please choose how many people." })
      .int()
      .min(1)
      .max(6, { error: "For groups larger than 6, please contact us on WhatsApp." }),
    companions: optionalText(900),
    roomingPreference: optionalText(300),
  }),
  emergency: z.object({
    emergencyName: optionalText(120),
    emergencyRelationship: optionalText(60),
    emergencyPhone: z.union([phone, z.literal("")]).optional().transform((v) => (v ? v : undefined)),
  }),
  needs: z.object({
    accessibilityNeeds: optionalText(1000),
    dietaryNeeds: optionalText(500),
    healthConsent: z.boolean().default(false),
  }),
  consent: z.object({
    consentInterest: z.literal(true, { error: "Please confirm you understand how places are confirmed." }),
    consentTerms: z.literal(true, { error: "Please agree to the booking terms and cancellation policy to continue." }),
    consentPrivacy: z.literal(true, { error: "Please agree to the privacy notice to continue." }),
    consentUpdates: z.boolean().default(false),
  }),
} as const;

export type StepKey = keyof typeof stepSchemas;
export const stepOrder: StepKey[] = ["about", "group", "emergency", "needs", "consent"];

export const registrationSchema = stepSchemas.about
  .extend(stepSchemas.group.shape)
  .extend(stepSchemas.emergency.shape)
  .extend(stepSchemas.needs.shape)
  .extend(stepSchemas.consent.shape)
  .superRefine((v, ctx) => {
    if (v.partySize > 1 && !v.companions) {
      ctx.addIssue({
        code: "custom",
        path: ["companions"],
        message: "Please list the names of the others travelling with you, as on their passports.",
      });
    }
    if ((v.accessibilityNeeds || v.dietaryNeeds) && !v.healthConsent) {
      ctx.addIssue({
        code: "custom",
        path: ["healthConsent"],
        message: "Please tick the box so we can use this information to care for you.",
      });
    }
  });

export type RegistrationInput = z.input<typeof registrationSchema>;
export type RegistrationData = z.output<typeof registrationSchema>;

/** Turns zod issues into { field: message } for the form. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
