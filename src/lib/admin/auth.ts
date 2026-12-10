import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { readSession, type Admin } from "./session";

export type { Admin };

/**
 * Data Access Layer entry point: every admin page and action calls this; the export route uses readSession.
 * Not cached across requests on purpose, so signing out or disabling an account takes effect at once.
 */
export const getCurrentAdmin = cache(async (): Promise<Admin> => {
  const admin = await readSession();
  if (!admin) redirect("/admin/login");
  return admin;
});
