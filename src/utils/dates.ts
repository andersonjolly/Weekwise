const DAY_MS = 24 * 60 * 60 * 1000;

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function startOfWeek(date: Date = new Date()): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const weekday = copy.getDay();
  const diff = weekday === 0 ? -6 : 1 - weekday;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function addWeeks(isoDate: string, weeks: number): string {
  return toIsoDate(addDays(parseIsoDate(isoDate), weeks * 7));
}

export function weekDates(weekStartDate: string): string[] {
  const start = parseIsoDate(weekStartDate);
  return Array.from({ length: 7 }, (_, index) => toIsoDate(addDays(start, index)));
}

export function formatDayLabel(isoDate: string): string {
  return parseIsoDate(isoDate).toLocaleDateString('en-GB', { weekday: 'long' });
}

export function formatShortDate(isoDate: string): string {
  return parseIsoDate(isoDate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatWeekRange(weekStartDate: string): string {
  const start = parseIsoDate(weekStartDate);
  const end = addDays(start, 6);
  const startLabel = start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const endLabel = end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${startLabel} – ${endLabel}`;
}

export function formatExpiry(isoDate?: string): string | null {
  if (!isoDate) return null;
  return parseIsoDate(isoDate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
  });
}

export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const target = parseIsoDate(isoDate).getTime();
  return Math.round((target - start) / DAY_MS);
}

export function expiryStatus(isoDate?: string, today: Date = new Date()): 'none' | 'soon' | 'expired' {
  if (!isoDate) return 'none';
  const remaining = daysUntil(isoDate, today);
  if (remaining < 0) return 'expired';
  if (remaining <= 3) return 'soon';
  return 'none';
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
