const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const dateOnly = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Dates in admin pages and exports are shown in Nigerian time (WAT). */
export function formatDateTime(d: Date | null | undefined) {
  return d ? dateTime.format(d) : "";
}

export function formatDate(d: Date | null | undefined) {
  return d ? dateOnly.format(d) : "";
}

/** YYYY-MM-DD in Nigerian time, for date inputs. */
export function lagosDay(d: Date) {
  return d.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
}
