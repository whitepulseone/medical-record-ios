/** A calendar day as "2026-12-02", in the phone's own time zone. */
export function toDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The last `count` days up to today, oldest first. */
export function lastDays(count: number, now = new Date()) {
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() - (count - 1 - i));
    return toDay(day);
  });
}

export function fromDay(day: string) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}
