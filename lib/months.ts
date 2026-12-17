// Months are stored as the first day of the month, e.g. "2026-12-01".

// The office time zone decides when a new review month starts.
const OFFICE_TIME_ZONE = "Asia/Kolkata";

export function getCurrentMonth() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: OFFICE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const valueOf = (type: string) => parts.find((part) => part.type === type)!.value;

  return `${valueOf("year")}-${valueOf("month")}-01`;
}

/** "2026-12-01" becomes "December 2026". */
export function formatMonth(month: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(month));
}

/** "2026-12-01" becomes "Dec". */
export function formatShortMonth(month: string) {
  return new Intl.DateTimeFormat("en", { timeZone: "UTC", month: "short" }).format(
    new Date(month),
  );
}
