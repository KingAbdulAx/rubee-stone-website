/**
 * On Vercel the site is only a preview for looking at: Vercel keeps no files between requests, so the
 * SQLite database can't work there. The form can be tried but saves nothing, and admin is closed.
 * Vercel sets VERCEL=1 itself; the live server never has it.
 */
export const isPreviewSite = process.env.VERCEL === "1";
