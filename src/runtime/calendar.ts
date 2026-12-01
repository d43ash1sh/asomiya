/**
 * Pure Assamese solar calendar (Bhaskarabda / ভাস্কৰাব্দ) and Gregorian date formatting helpers.
 * Uses fixed standard solar transitions aligned to traditional panjika dates
 * (ব'হাগ ১ = Apr 15, কাতি ১ = Oct 18, মাঘ ১ = Jan 15).
 */

export const ASSAMESE_DAYS = [
  'দেওবাৰ',
  'সোমবাৰ',
  'মঙলবাৰ',
  'বুধবাৰ',
  'বৃহস্পতিবাৰ',
  'শুক্ৰবাৰ',
  'শনিবাৰ',
] as const;

export const GREGORIAN_MONTHS_AS = [
  'জানুৱাৰী',
  'ফেব্ৰুৱাৰী',
  'মাৰ্চ',
  'এপ্ৰিল',
  "মে'",
  'জুন',
  'জুলাই',
  'আগষ্ট',
  'ছেপ্টেম্বৰ',
  'অক্টোবৰ',
  'নৱেম্বৰ',
  'ডিচেম্বৰ',
] as const;

export const ASSAMESE_MONTHS = [
  "ব'হাগ",
  'জেঠ',
  'আহাৰ',
  'শাওন',
  'ভাদ',
  'আহিন',
  'কাতি',
  'আঘোণ',
  'পুহ',
  'মাঘ',
  'ফাগুন',
  "চ'ত",
] as const;

export const ASSAMESE_SEASONS = ['গ্ৰীষ্ম', 'বৰ্ষা', 'শৰৎ', 'হেমন্ত', 'শীত', 'বসন্ত'] as const;

interface SolarTransition {
  readonly gMonth: number;
  readonly gDay: number;
  readonly asMonthIndex: number;
}

const SOLAR_TRANSITIONS: readonly SolarTransition[] = [
  { gMonth: 0, gDay: 15, asMonthIndex: 9 }, // মাঘ (Jan 15)
  { gMonth: 1, gDay: 13, asMonthIndex: 10 }, // ফাগুন (Feb 13)
  { gMonth: 2, gDay: 15, asMonthIndex: 11 }, // চ'ত (Mar 15)
  { gMonth: 3, gDay: 15, asMonthIndex: 0 }, // ব'হাগ (Apr 15)
  { gMonth: 4, gDay: 16, asMonthIndex: 1 }, // জেঠ (May 16)
  { gMonth: 5, gDay: 16, asMonthIndex: 2 }, // আহাৰ (Jun 16)
  { gMonth: 6, gDay: 18, asMonthIndex: 3 }, // শাওন (Jul 18)
  { gMonth: 7, gDay: 18, asMonthIndex: 4 }, // ভাদ (Aug 18)
  { gMonth: 8, gDay: 18, asMonthIndex: 5 }, // আহিন (Sep 18)
  { gMonth: 9, gDay: 18, asMonthIndex: 6 }, // কাতি (Oct 18)
  { gMonth: 10, gDay: 17, asMonthIndex: 7 }, // আঘোণ (Nov 17)
  { gMonth: 11, gDay: 16, asMonthIndex: 8 }, // পুহ (Dec 16)
];

function makeUtcDate(year: number, monthZeroBased: number, day: number): Date {
  const d = new Date(0);
  d.setUTCFullYear(year, monthZeroBased, day);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export function isValidGregorianDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = makeUtcDate(year, month - 1, day);
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

export function todayYmd(): readonly [number, number, number] {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()];
}

export interface BhaskarabdaDate {
  readonly year: number;
  readonly month: string;
  readonly day: number;
  readonly weekday: string;
  readonly season: string;
}

export function toBhaskarabda(year: number, month: number, day: number): BhaskarabdaDate {
  const gMonth = month - 1;
  const isBeforeBohag = gMonth < 3 || (gMonth === 3 && day < 15);
  const asYear = isBeforeBohag ? year - 594 : year - 593;

  let startYear = year;
  let startMonth = 11;
  let startDay = 16;
  let asMonthIndex = 8; // পুহ

  if (gMonth === 0 && day < 15) {
    startYear = year - 1;
  } else {
    for (let i = SOLAR_TRANSITIONS.length - 1; i >= 0; i--) {
      const t = SOLAR_TRANSITIONS[i];
      if (t !== undefined && (gMonth > t.gMonth || (gMonth === t.gMonth && day >= t.gDay))) {
        startYear = year;
        startMonth = t.gMonth;
        startDay = t.gDay;
        asMonthIndex = t.asMonthIndex;
        break;
      }
    }
  }

  const startMs = makeUtcDate(startYear, startMonth, startDay).getTime();
  const targetDate = makeUtcDate(year, gMonth, day);
  const asDay = Math.round((targetDate.getTime() - startMs) / 86_400_000) + 1;

  return {
    year: asYear,
    month: ASSAMESE_MONTHS[asMonthIndex] ?? "ব'হাগ",
    day: asDay,
    weekday: ASSAMESE_DAYS[targetDate.getUTCDay()] ?? 'দেওবাৰ',
    season: ASSAMESE_SEASONS[Math.floor(asMonthIndex / 2)] ?? 'গ্ৰীষ্ম',
  };
}

export function formatGregorianAssamese(
  year: number,
  month: number,
  day: number,
  formatNum: (value: number) => string,
): string {
  const target = makeUtcDate(year, month - 1, day);
  const weekday = ASSAMESE_DAYS[target.getUTCDay()] ?? 'দেওবাৰ';
  const monthName = GREGORIAN_MONTHS_AS[month - 1] ?? 'জানুৱাৰী';
  return `${weekday}, ${formatNum(day)} ${monthName} ${formatNum(year)}`;
}
