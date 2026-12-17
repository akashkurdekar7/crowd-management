export function getStartOfDayUtc(timeZone: string, now: Date = new Date()): number {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  const targetMidnight = Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day));

  let timestamp = targetMidnight;

  // Correct the initial UTC estimate using the site's timezone offset.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const zonedParts = formatter.formatToParts(new Date(timestamp));
    const zonedValues = Object.fromEntries(zonedParts.map(({ type, value }) => [type, value]));

    const representedAsUtc = Date.UTC(
      Number(zonedValues.year),
      Number(zonedValues.month) - 1,
      Number(zonedValues.day),
      Number(zonedValues.hour),
      Number(zonedValues.minute),
      Number(zonedValues.second),
    );

    timestamp += targetMidnight - representedAsUtc;
  }

  return timestamp;
}

export function getStartOfDayForDateUtc(date: string, timeZone: string): number {
  const [year, month, day] = date.split('-').map(Number);

  if (!year || !month || !day || !timeZone) {
    throw new Error('A valid date and timezone are required.');
  }

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const targetMidnight = Date.UTC(year, month - 1, day);
  let timestamp = targetMidnight;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(timestamp)).map(({ type, value }) => [type, value]),
    );

    const representedAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    );

    timestamp += targetMidnight - representedAsUtc;
  }

  return timestamp;
}

export function getEndOfDayUtc(date: string, timeZone: string): number {
  const [year, month, day] = date.split('-').map(Number);

  const nextDate = new Date(Date.UTC(year, month - 1, day + 1));

  const nextDateString = [
    nextDate.getUTCFullYear(),
    String(nextDate.getUTCMonth() + 1).padStart(2, '0'),
    String(nextDate.getUTCDate()).padStart(2, '0'),
  ].join('-');

  return getStartOfDayForDateUtc(nextDateString, timeZone) - 1;
}

export function getTodayDateInTimezone(timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return `${values.year}-${values.month}-${values.day}`;
}
export function getYesterdayDateInTimezone(timeZone: string): string {
  const today = getTodayDateInTimezone(timeZone);
  const [year, month, day] = today.split('-').map(Number);

  const yesterday = new Date(Date.UTC(year, month - 1, day - 1));

  return [
    yesterday.getUTCFullYear(),
    String(yesterday.getUTCMonth() + 1).padStart(2, '0'),
    String(yesterday.getUTCDate()).padStart(2, '0'),
  ].join('-');
}
