import "server-only";
import crypto from "node:crypto";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { and, eq, gt, lt } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { adminSessions, adminUsers, type AdminRole } from "@/lib/db/schema";

export const SESSION_COOKIE = "rsv_admin";
const SESSION_HOURS = 12;

export type Admin = { id: number; email: string; name: string; role: AdminRole };

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function secureCookie() {
  // Browsers treat http://localhost as secure, so this works in local testing too.
  // ADMIN_INSECURE_COOKIE=1 is only for a trial run over plain http on another host.
  return process.env.NODE_ENV === "production" && process.env.ADMIN_INSECURE_COOKIE !== "1";
}

/** Creates a session row and sets the cookie. Call only from a Server Action or Route Handler. */
export async function startSession(userId: number) {
  const db = getDb();
  const now = new Date();
  db.delete(adminSessions).where(lt(adminSessions.expiresAt, now)).run();

  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + SESSION_HOURS * 60 * 60 * 1000);
  db.insert(adminSessions).values({ tokenHash: hashToken(token), userId, expiresAt }).run();
  db.update(adminUsers).set({ lastLoginAt: now }).where(eq(adminUsers.id, userId)).run();

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: secureCookie(),
    sameSite: "lax",
    path: "/admin",
    expires: expiresAt,
  });
}

/** Deletes the session row and the cookie. Call only from a Server Action or Route Handler. */
export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) getDb().delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(token))).run();
  store.delete({ name: SESSION_COOKIE, path: "/admin" });
}

/** Reads the cookie and returns the signed-in admin, or null. Checks expiry and that the account is active. */
export async function readSession(): Promise<Admin | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  await connection(); // the expiry check needs the real time of this request
  const row = getDb()
    .select({ id: adminUsers.id, email: adminUsers.email, name: adminUsers.name, role: adminUsers.role })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
    .where(
      and(eq(adminSessions.tokenHash, hashToken(token)), gt(adminSessions.expiresAt, new Date()), eq(adminUsers.active, true)),
    )
    .get();
  return row ?? null;
}
