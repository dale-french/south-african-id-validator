/**
 * Extract and validate the date of birth from a South African ID number.
 *
 * The first six digits encode `YYMMDD`. The century is inferred using a
 * rolling 100-year window ending on `referenceDate`: a candidate year in the
 * current century that would place the birth date after `referenceDate` is
 * treated as belonging to the previous century.
 *
 * **Limitation:** Because South African IDs only encode a two-digit year,
 * ages 0–99 and 100+ are indistinguishable without external context. This
 * heuristic supports modern Smart IDs issued from birth, so holders aged
 * 100 or older on `referenceDate` wrap into the current century.
 *
 * @param idNumber A 13-digit ID number. The caller is responsible for length
 * and character-class validation.
 * @param referenceDate The date used as "today" for the century-inference
 * rule (compared by calendar date). Inject a fixed value for deterministic
 * tests; defaults to `new Date()`.
 * @returns The parsed `Date`, or `null` if the encoded date is not a real
 * calendar date (e.g. Feb 30, Feb 29 of a non-leap year).
 */
export function parseDateOfBirth(idNumber: string, referenceDate: Date = new Date()): Date | null {
  const yy = Number(idNumber.slice(0, 2));
  const mm = Number(idNumber.slice(2, 4));
  const dd = Number(idNumber.slice(4, 6));

  const refYear = referenceDate.getFullYear();
  const currentCentury = Math.floor(refYear / 100) * 100;
  let year = currentCentury + yy;

  const candidate = new Date(year, mm - 1, dd);
  const today = new Date(refYear, referenceDate.getMonth(), referenceDate.getDate());

  if (candidate > today) {
    year -= 100;
  }

  const dateOfBirth = new Date(year, mm - 1, dd);

  if (
    dateOfBirth.getFullYear() !== year ||
    dateOfBirth.getMonth() !== mm - 1 ||
    dateOfBirth.getDate() !== dd
  ) {
    return null;
  }

  return dateOfBirth;
}
