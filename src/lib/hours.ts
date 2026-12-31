/**
 * Showroom open/closed status computed in India Standard Time so the label is
 * correct for visitors in any timezone.
 *
 * Hours: Monday closed; Tuesday–Sunday 11:00–20:30 IST.
 */

interface DaySchedule {
  open: number;
  close: number;
}

// Minutes from midnight, indexed by JS weekday (0 = Sunday … 6 = Saturday).
// Monday is null because the showroom is closed.
const SCHEDULE: readonly (DaySchedule | null)[] = [
  { open: 11 * 60, close: 20 * 60 + 30 }, // Sunday
  null, // Monday
  { open: 11 * 60, close: 20 * 60 + 30 }, // Tuesday
  { open: 11 * 60, close: 20 * 60 + 30 }, // Wednesday
  { open: 11 * 60, close: 20 * 60 + 30 }, // Thursday
  { open: 11 * 60, close: 20 * 60 + 30 }, // Friday
  { open: 11 * 60, close: 20 * 60 + 30 }, // Saturday
];

const WEEKDAY_INDEX: Readonly<Record<string, number>> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const OPEN_MINUTES = 11 * 60;
const CLOSE_MINUTES = 20 * 60 + 30;

export interface ShowroomStatus {
  open: boolean;
  label: string;
}

/** Formats a 24-hour "HH:MM" string as a friendly 12-hour label. */
export function formatShowroomTime(value: string): string {
  const [hours24, minutes] = value.split(":").map(Number);
  const suffix = hours24 >= 12 ? "pm" : "am";
  const hours12 = hours24 % 12 || 12;
  return minutes > 0
    ? `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`
    : `${hours12} ${suffix}`;
}

function formatMinutes(minutes: number): string {
  const hours24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours24 >= 12 ? "pm" : "am";
  const hours12 = hours24 % 12 || 12;
  return mins > 0
    ? `${hours12}:${String(mins).padStart(2, "0")} ${suffix}`
    : `${hours12} ${suffix}`;
}

/**
 * Finds the next open day at or after `startDay` (searching up to a week) and
 * returns how many days ahead it is plus the schedule for that day.
 */
function findNextOpenDay(
  startDay: number,
): { offset: number; day: number; schedule: DaySchedule } {
  for (let offset = 1; offset <= 7; offset += 1) {
    const day = (startDay + offset) % 7;
    const schedule = SCHEDULE[day];
    if (schedule) {
      return { offset, day, schedule };
    }
  }
  // Unreachable with the current schedule, but keeps the return type total.
  return {
    offset: 1,
    day: startDay,
    schedule: { open: OPEN_MINUTES, close: CLOSE_MINUTES },
  };
}

export function getShowroomStatus(now: Date = new Date()): ShowroomStatus {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(
    parts.find((part) => part.type === "minute")?.value ?? "0",
  );

  const day = WEEKDAY_INDEX[weekday] ?? 0;
  const minutes = (hour % 24) * 60 + minute;
  const today = SCHEDULE[day];

  if (today && minutes >= today.open && minutes < today.close) {
    const remaining = today.close - minutes;
    return {
      open: true,
      label:
        remaining <= 60
          ? `Open now · closes in ${remaining} min`
          : `Open now · until ${formatMinutes(today.close)}`,
    };
  }

  if (today && minutes < today.open) {
    return {
      open: false,
      label: `Closed · opens today at ${formatMinutes(today.open)}`,
    };
  }

  const next = findNextOpenDay(day);
  const openLabel = formatMinutes(next.schedule.open);
  // A closed-all-day Monday names the day explicitly; an evening close after a
  // trading day says "tomorrow" unless the next day is also closed.
  const when = today && next.offset === 1 ? "tomorrow" : DAY_NAMES[next.day];
  return {
    open: false,
    label: `Closed · opens ${when} at ${openLabel}`,
  };
}
