export interface BirthdayEntry {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD or MM-DD
  email?: string;
  note?: string;
}

export function getDaysUntilBirthday(dateStr: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const parts = dateStr.split('-').map(Number);
  const month = parts.length === 3 ? parts[1] - 1 : parts[0] - 1;
  const day = parts.length === 3 ? parts[2] : parts[1];

  let next = new Date(now.getFullYear(), month, day);
  if (next < today) {
    next = new Date(now.getFullYear() + 1, month, day);
  }
  return Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getUpcomingBirthdays(list: BirthdayEntry[], withinDays = 7) {
  return list
    .map((entry) => ({ ...entry, daysLeft: getDaysUntilBirthday(entry.date) }))
    .filter((entry) => entry.daysLeft <= withinDays)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function buildBirthdayReminderMailto(
  toEmail: string,
  entry: BirthdayEntry & { daysLeft: number }
): string {
  const when = entry.daysLeft === 0 ? 'today' : `in ${entry.daysLeft} day(s)`;
  const subject = encodeURIComponent(`Birthday Reminder: ${entry.name} (${when})`);
  const body = encodeURIComponent(
    `Hi,\n\nReminder: ${entry.name}'s birthday is ${when} (${entry.date}).` +
      (entry.note ? `\nNote: ${entry.note}` : '') +
      `\n\n— My Journey`
  );
  return `mailto:${encodeURIComponent(toEmail)}?subject=${subject}&body=${body}`;
}
