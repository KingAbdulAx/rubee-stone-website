"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { adminUsers } from "@/lib/db/schema";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getDummyHash, verifyPassword } from "@/lib/admin/password";
import { endSession, readSession, startSession } from "@/lib/admin/session";
import { addNote, changeState, isRegistrationState, logAdminEvent } from "@/lib/admin/registrations";
import { normaliseReference } from "@/lib/registration/service";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type FormState = { error?: string; ok?: string } | undefined;

const loginSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(200),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email and password." };
  const email = parsed.data.email.trim().toLowerCase();

  const ip = clientIp(await headers());
  if (!rateLimit(`login-ip:${ip}`, 10, 15 * 60_000) || !rateLimit(`login-email:${email}`, 5, 15 * 60_000)) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const user = getDb().select().from(adminUsers).where(eq(adminUsers.email, email)).get();
  // Always check a hash, so an unknown email takes as long as a wrong password.
  const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid || !user.active) {
    logAdminEvent(email, "login_failed", `ip=${ip}`);
    return { error: "That email and password don't match an active account." };
  }

  await startSession(user.id);
  logAdminEvent(user.email, "login", `ip=${ip}`);
  redirect("/admin");
}

export async function logout() {
  const admin = await readSession();
  await endSession();
  if (admin) logAdminEvent(admin.email, "logout");
  redirect("/admin/login");
}

const stateSchema = z.object({
  reference: z.string(),
  to: z.string().refine(isRegistrationState),
  note: z.string().trim().max(1000).optional(),
  allowOverCapacity: z.literal("on").optional(),
});

export async function updateState(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getCurrentAdmin();
  if (admin.role !== "admin") return { error: "Your account can view registrations but not change them." };
  const parsed = stateSchema.safeParse({
    reference: formData.get("reference"),
    to: formData.get("to"),
    note: formData.get("note") || undefined,
    allowOverCapacity: formData.get("allowOverCapacity") || undefined,
  });
  const reference = parsed.success ? normaliseReference(parsed.data.reference) : null;
  if (!parsed.success || !reference || !isRegistrationState(parsed.data.to)) return { error: "Choose a new state." };

  const result = changeState(reference, parsed.data.to, admin.email, {
    note: parsed.data.note,
    allowOverCapacity: parsed.data.allowOverCapacity === "on",
  });
  if (!result.ok) return { error: result.error };
  refresh();
  return { ok: "State updated." };
}

const noteSchema = z.object({ reference: z.string(), note: z.string().trim().min(1).max(2000) });

export async function saveNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getCurrentAdmin();
  if (admin.role !== "admin") return { error: "Your account can view registrations but not add notes." };
  const parsed = noteSchema.safeParse({ reference: formData.get("reference"), note: formData.get("note") });
  const reference = parsed.success ? normaliseReference(parsed.data.reference) : null;
  if (!parsed.success || !reference) return { error: "Write a note first." };
  const result = addNote(reference, admin.email, parsed.data.note);
  if (!result.ok) return { error: result.error };
  refresh();
  return { ok: "Note added." };
}
