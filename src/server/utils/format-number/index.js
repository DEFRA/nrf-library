// Enough to show any amount the backend stores without rounding it
const MAXIMUM_FRACTION_DIGITS = 20

const formatter = new Intl.NumberFormat('en-GB', {
  maximumFractionDigits: MAXIMUM_FRACTION_DIGITS
})

/**
 * Format a number with a comma between thousands, for example '1,200', and
 * keep every decimal place, for example '9,876.25'. Used for counts a page or
 * an email shows in full, such as housing units, and for impact totals.
 *
 * Nothing is rounded unless a value has more than twenty decimal places, so
 * pass a stored value rather than one worked out in JavaScript: a numeric
 * string keeps each of its digits, up to twenty decimal places, while a
 * number added up in JavaScript shows its rounding noise, as 0.1 + 0.2 gives
 * '0.30000000000000004'.
 *
 * A missing value (null, undefined or an empty string) gives undefined, so a
 * summary list can leave its row out and a table its cell blank rather than
 * show a blank figure. Any other value is read as a number, as the native
 * formatter reads it, so text that is not numeric gives 'NaN', which is a bug
 * in the caller.
 *
 * @param {number | string | null | undefined} value - the number, or a numeric string
 * @returns {string | undefined} the formatted number, or undefined for a missing value
 */
export function formatNumber(value) {
  if (value == null || value === '') {
    return undefined
  }

  return formatter.format(value)
}
