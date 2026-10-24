const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const timestamp = Date.parse(iso);
  if (!Number.isFinite(timestamp) || !Number.isFinite(now)) return "日時不明";

  const elapsed = Math.max(0, now - timestamp);
  if (elapsed < MINUTE_MS) return "たった今";

  const minutes = Math.floor(elapsed / MINUTE_MS);
  if (minutes < 60) return `${minutes}分`;

  const hours = Math.floor(elapsed / HOUR_MS);
  if (hours < 24) return `${hours}時間`;

  const days = Math.floor(elapsed / DAY_MS);
  if (days < 7) return `${days}日`;
  if (days < 28) return `${Math.floor(days / 7)}週`;
  if (days < 365) return `${Math.max(1, Math.floor(days / 30))}か月`;
  return `${Math.floor(days / 365)}年`;
}

export function millisecondsUntilNextRelativeTimeChange(
  iso: string,
  now = Date.now(),
): number | null {
  const timestamp = Date.parse(iso);
  if (!Number.isFinite(timestamp) || !Number.isFinite(now)) return null;
  if (timestamp > now) return timestamp - now + MINUTE_MS;

  const elapsed = now - timestamp;
  if (elapsed < MINUTE_MS) return MINUTE_MS - elapsed;

  const minutes = Math.floor(elapsed / MINUTE_MS);
  if (minutes < 60) return (minutes + 1) * MINUTE_MS - elapsed;

  const hours = Math.floor(elapsed / HOUR_MS);
  if (hours < 24) return (hours + 1) * HOUR_MS - elapsed;

  const days = Math.floor(elapsed / DAY_MS);
  if (days < 7) return (days + 1) * DAY_MS - elapsed;
  if (days < 28) return (Math.floor(days / 7) + 1) * 7 * DAY_MS - elapsed;
  if (days < 365) {
    const months = Math.max(1, Math.floor(days / 30));
    const nextMonthBoundary = months === 1 ? 60 : (months + 1) * 30;
    return Math.min(nextMonthBoundary, 365) * DAY_MS - elapsed;
  }

  return (Math.floor(days / 365) + 1) * 365 * DAY_MS - elapsed;
}

const ABSOLUTE_DATE_TIME = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatAbsoluteDateTime(iso: string): string {
  const timestamp = Date.parse(iso);
  if (!Number.isFinite(timestamp)) return "日時不明";
  return ABSOLUTE_DATE_TIME.format(timestamp);
}
