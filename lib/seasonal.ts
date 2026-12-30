// Seasonal themes that switch on and off by date (India time), so no deploy is
// needed to remove them. Times are in UTC; IST is UTC+05:30.

/** New Year 2027 theme: 30 Dec 2026 00:00 IST to 6 Jan 2027 00:00 IST. */
export const NEW_YEAR = {
  year: 2027,
  start: Date.UTC(2026, 11, 29, 18, 30), // 30 Dec 2026, 00:00 IST
  midnight: Date.UTC(2026, 11, 31, 18, 30), // 1 Jan 2027, 00:00 IST
  end: Date.UTC(2027, 0, 5, 18, 30), // 6 Jan 2027, 00:00 IST
}

export function isNewYearSeason(now = Date.now()): boolean {
  if (process.env.NEXT_PUBLIC_FORCE_NEW_YEAR === '1') return true
  return now >= NEW_YEAR.start && now < NEW_YEAR.end
}
