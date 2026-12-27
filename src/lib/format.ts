const long = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const short = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

const utc = (value: string) => new Date(`${value.length === 7 ? `${value}-01` : value}T00:00:00Z`);

export const formatDay = (value: string) => long.format(utc(value));
export const formatMonth = (value: string) => short.format(utc(value));

type Period = { start?: string | undefined; end?: string | undefined };

export function formatPeriod({ start, end }: Period) {
  if (!start) return `Until ${formatMonth(end!)}`;
  return `${formatMonth(start)} to ${end ? formatMonth(end) : 'now'}`;
}

export function formatYears({ start, end }: Period) {
  const from = start?.slice(0, 4);
  const to = end?.slice(0, 4);
  if (!from) return `until ${to}`;
  if (!to) return `since ${from}`;
  return from === to ? from : `${from} to ${to}`;
}

/** 2021, 2021-07 or 2021-Q1. */
export function formatAwardDate(value: string) {
  if (value.length === 4) return value;
  if (value.includes('Q')) return `${value.slice(5)} ${value.slice(0, 4)}`;
  return formatMonth(value);
}
