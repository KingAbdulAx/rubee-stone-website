"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { isPreviewSite } from "@/lib/preview";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createRegistration } from "@/lib/registration/service";
import { sendRegistrationReceived, sendTeamNotice } from "@/lib/registration/emails";
import { fieldErrors, registrationSchema } from "@/lib/registration/validation";

export type SubmitResult =
  | { ok: true; reference: string }
  | { ok: false; errors: Record<string, string> };

export async function submitRegistration(input: unknown, honeypot: string): Promise<SubmitResult> {
  // Bots fill the hidden field; refuse without saving anything.
  if (honeypot) return { ok: false, errors: { form: "Something went wrong. Please try again." } };

  if (isPreviewSite) {
    return { ok: false, errors: { form: "This is a preview of the website, so nothing was saved. To register now, message us on WhatsApp." } };
  }

  const ip = clientIp(await headers());
  if (!rateLimit(`register:${ip}`, 5, 10 * 60 * 1000)) {
    return {
      ok: false,
      errors: { form: "Too many attempts. Please wait a few minutes, or register on WhatsApp instead." },
    };
  }

  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  try {
    const registration = createRegistration(parsed.data);
    after(async () => {
      await sendRegistrationReceived(registration);
      await sendTeamNotice(registration);
    });
    return { ok: true, reference: registration.reference };
  } catch (err) {
    console.error("[register] failed", err);
    return {
      ok: false,
      errors: { form: "We couldn’t save your registration. Please try again, or register on WhatsApp." },
    };
  }
}
