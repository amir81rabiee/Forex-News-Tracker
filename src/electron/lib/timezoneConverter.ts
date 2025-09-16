/**
 * Convert a 12-hour time (e.g. "2:11pm", "02:11 PM", "12:00am") in a given IANA timezone
 * to the corresponding UTC instant and the timezone offset at that instant.
 *
 * - time12: string in 12-hour format (h:mmam/pm, h:mm am/pm, etc.)
 * - timeZone: IANA timezone string, e.g. "Europe/Berlin", "America/Chicago"
 *
 * Returns:
 * {
 *   utcIso: string,          // full ISO instant in UTC, e.g. "2025-09-12T11:11:00.000Z"
 *   utcTime: string,         // HH:MM:SS in UTC, e.g. "11:11:00"
 *   offsetMinutes: number,   // timezone offset in minutes (positive means tz ahead of UTC)
 *   offsetString: string,    // formatted offset like "+02:00" or "-05:30"
 *   localDate: string,       // date used in target tz (YYYY-MM-DD)
 *   localTime: string,       // 24-hour local time used (HH:MM:SS)
 * }
 *
 * Notes:
 * - If no explicit date is given, the function uses "today" in the target timezone.
 * - Throws an Error on invalid input (bad time string or invalid IANA timezone).
 */

type ConversionResult = {
  utcIso: string;
  utcTime: string;
  offsetMinutes: number;
  offsetString: string;
  localDate: string;
  localTime: string;
};

export function convert12HourTimeToUTC(time12: string, timeZone: string): ConversionResult {
  // Helpers
  function parse12Hour(t: string) {
    // Accepts: "2:11pm", "02:11 PM", "12:00am", "7pm", "7:00 pM", etc.
    const cleaned = t.trim().toLowerCase();
    // regex: optional minutes, optional spaces, am/pm required
    const m = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i);
    if (!m) throw new Error(`Invalid time format: "${time12}". Expected like "2:11pm" or "02:11 PM".`);
    let hour = parseInt(m[1], 10);
    const minute = m[2] ? parseInt(m[2], 10) : 0;
    const ampm = m[3].toLowerCase();
    if (hour < 1 || hour > 12 || minute < 0 || minute > 59) {
      throw new Error(`Invalid hour/minute in "${time12}".`);
    }
    if (ampm === "am") {
      if (hour === 12) hour = 0;
    } else {
      // pm
      if (hour !== 12) hour += 12;
    }
    return { hour, minute };
  }

  function datePartsForNowInTZ(tz: string) {
    // get "today" in the target timezone (year, month, day)
    const dtf = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour12: false,
    });
    const parts = dtf.formatToParts(new Date());
    const get = (type: string) => {
      const p = parts.find((x) => x.type === type);
      if (!p) throw new Error(`Could not obtain ${type} for timezone ${tz}.`);
      return p.value;
    };
    return {
      year: Number(get("year")),
      month: Number(get("month")),
      day: Number(get("day")),
    };
  }

  function getPartsFromTimestampForTZ(ts: number, tz: string) {
    const df = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = df.formatToParts(new Date(ts));
    const pick = (type: string) => {
      const p = parts.find((x) => x.type === type);
      if (!p) throw new Error("formatToParts didn't return expected fields");
      return p.value;
    };
    return {
      year: Number(pick("year")),
      month: Number(pick("month")),
      day: Number(pick("day")),
      hour: Number(pick("hour")),
      minute: Number(pick("minute")),
      second: Number(pick("second")),
    };
  }

  function pad(n: number) {
    return n.toString().padStart(2, "0");
  }

  // --- Begin conversion ---
  const { hour: targetHour, minute: targetMinute } = parse12Hour(time12);

  // Use "today" in the target timezone so DST and date boundaries are correct
  const { year, month, day } = datePartsForNowInTZ(timeZone);

  // Desired local time components:
  const desiredYear = year;
  const desiredMonth = month; // 1-12
  const desiredDay = day;
  const desiredHour = targetHour; // 0-23
  const desiredMinute = targetMinute;
  const desiredSecond = 0;

  // Initial guess: interpret the desired wall-clock as if it were UTC (Date.UTC)
  let ts = Date.UTC(desiredYear, desiredMonth - 1, desiredDay, desiredHour, desiredMinute, desiredSecond);

  // Iteratively adjust timestamp until formatting that timestamp in the timezone
  // yields the desired Y/M/D/H/M. This converges in a few iterations.
  const MAX_ITERS = 20;
  let iter = 0;
  while (iter < MAX_ITERS) {
    iter++;
    const parts = getPartsFromTimestampForTZ(ts, timeZone);
    // If parts already match desired local wall-clock time, we're done
    if (
      parts.year === desiredYear &&
      parts.month === desiredMonth &&
      parts.day === desiredDay &&
      parts.hour === desiredHour &&
      parts.minute === desiredMinute
    ) {
      break;
    }
    // Construct UTC epoch for the observed local parts (interpreted as UTC)
    const observedUtcFromParts = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const desiredUtcFromDesiredLocal = Date.UTC(desiredYear, desiredMonth - 1, desiredDay, desiredHour, desiredMinute, desiredSecond);
    const delta = desiredUtcFromDesiredLocal - observedUtcFromParts;
    // Adjust timestamp
    ts += delta;
    // small safeguard (shouldn't happen in normal cases)
    if (!Number.isFinite(ts)) throw new Error("Failed to compute timestamp.");
  }

  // Now ts is the instant we want. Build outputs:
  const utcIso = new Date(ts).toISOString(); // instant in UTC
  const utcTime = `${pad(new Date(ts).getUTCHours())}:${pad(new Date(ts).getUTCMinutes())}`;

  // Compute offset: format ts for tz, then compare Date.UTC of those parts to ts.
  const observed = getPartsFromTimestampForTZ(ts, timeZone);
  const observedUtcFromParts = Date.UTC(observed.year, observed.month - 1, observed.day, observed.hour, observed.minute, observed.second);
  // offsetMinutes = (observedUtcFromParts - ts) / 60000
  const offsetMinutes = Math.round((observedUtcFromParts - ts) / 60000);

  // Format offset string like "+02:00" or "-05:30"
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absMinutes = Math.abs(offsetMinutes);
  const offHour = Math.floor(absMinutes / 60);
  const offMin = absMinutes % 60;
  const offsetString = `${sign}${pad(offHour)}:${pad(offMin)}`;

  const localDate = `${desiredYear}-${pad(desiredMonth)}-${pad(desiredDay)}`;
  const localTime = `${pad(desiredHour)}:${pad(desiredMinute)}`;

  return {
    utcIso,
    utcTime,
    offsetMinutes,
    offsetString,
    localDate,
    localTime,
  };
}
