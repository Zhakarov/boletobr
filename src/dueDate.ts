import type { ParseOptions } from './types';

const DAY_MS = 86_400_000;
/** Base date of the "fator de vencimento": 07/10/1997. */
const BASE_DATE_UTC = Date.UTC(1997, 9, 7);
/**
 * Span of one factor cycle. The factor runs 1000..9999 and then wraps back to
 * 1000 (FEBRABAN reset of 22/02/2025), so each cycle covers 9000 days.
 */
const CYCLE_DAYS = 9000;
/**
 * How far into the future a resolved due date is allowed to land. Cycles are
 * ~24.6 years apart, so a multi-year window safely disambiguates them while
 * still tolerating real-world due dates.
 */
const FUTURE_WINDOW_MS = 5 * 365 * DAY_MS;

/**
 * Converts a "fator de vencimento" into a due date.
 *
 * Returns `null` for factor `0`, which means "no due date" (à vista).
 *
 * Because the factor wraps every 9000 days, a given value maps to multiple
 * calendar dates. The correct one is resolved relative to
 * {@link ParseOptions.referenceDate} (defaults to now): the latest cycle whose
 * date does not overshoot a multi-year future window is chosen.
 */
export function fatorToDate(fator: number, options: ParseOptions = {}): Date | null {
  if (!Number.isInteger(fator) || fator <= 0) return null;
  const reference = options.referenceDate ?? new Date();
  const cutoff = reference.getTime() + FUTURE_WINDOW_MS;
  let candidate = BASE_DATE_UTC + fator * DAY_MS;
  while (candidate + CYCLE_DAYS * DAY_MS <= cutoff) {
    candidate += CYCLE_DAYS * DAY_MS;
  }
  return new Date(candidate);
}

/**
 * Converts a date into its "fator de vencimento", reduced into the printed
 * 1000..9999 range.
 */
export function dateToFator(date: Date): number {
  const utc = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  let fator = Math.round((utc - BASE_DATE_UTC) / DAY_MS);
  while (fator > 9999) fator -= CYCLE_DAYS;
  return fator;
}
