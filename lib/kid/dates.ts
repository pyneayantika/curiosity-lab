/** "2 Dec 2026" in Pune time, for the Explorer Card and journal. */
export function friendlyDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(
    new Date(iso),
  );
}
