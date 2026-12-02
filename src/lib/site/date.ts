export interface Calendar {
  year: (date: Date) => number;
  date: (date: Date) => string;
  dateTime: (date: Date) => string;
  // "2025-01-31" の形の日付
  isoDate: (date: Date) => string;
  // その日付の 0 時。形が違うか暦にない日付なら null
  startOfDay: (isoDate: string) => Date | null;
}

export const createCalendar = ({ locale, timeZone }: { locale: string; timeZone: string }): Calendar => {
  const yearFormat = new Intl.DateTimeFormat(locale, { timeZone, year: "numeric" });
  const dateFormat = new Intl.DateTimeFormat(locale, { timeZone });
  const timeFormat = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit", second: "2-digit" });
  const partsFormat = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const fieldsOf = (date: Date) => Object.fromEntries(
    partsFormat.formatToParts(date).filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]),
  );
  // その瞬間の、タイムゾーンの時計と UTC の差（ミリ秒）
  const offsetAt = (instant: number): number => {
    const { year, month, day, hour, minute, second } = fieldsOf(new Date(instant));
    return Date.UTC(year, month - 1, day, hour, minute, second) - Math.floor(instant / 1000) * 1000;
  };
  const isoDate = (date: Date): string => {
    const { year, month, day } = fieldsOf(date);
    return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  };

  return {
    year: (date) => {
      const year = yearFormat.formatToParts(date).find((part) => part.type === "year");
      if (!year) {
        throw new Error(`Failed to get year from ${date.toISOString()}`);
      }
      return Number(year.value);
    },
    date: (date) => dateFormat.format(date),
    dateTime: (date) => `${dateFormat.format(date)} ${timeFormat.format(date)}`,
    isoDate,
    startOfDay: (value) => {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if (!match) {
        return null;
      }
      const [year, month, day] = match.slice(1).map(Number);
      const wall = Date.UTC(year, month - 1, day);
      // 差は瞬間によって変わりうる（夏時間）ので、求めた瞬間での差で一度直す
      const start = new Date(wall - offsetAt(wall - offsetAt(wall)));
      return isoDate(start) === value ? start : null;
    },
  };
};
