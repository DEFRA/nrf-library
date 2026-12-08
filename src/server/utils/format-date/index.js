const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]

/**
 * A date-only string ('2023-02-01') is read as midnight local time, so it
 * keeps its day in every time zone; new Date() would read it as UTC. A day
 * that does not exist, such as '2023-02-31', is invalid rather than rolled
 * over into the next month.
 * @param {string} value
 * @returns {Date}
 */
function parseDateOnly(value) {
  const [, year, month, day] = dateOnly.exec(value).map(Number)
  const date = new Date(year, month - 1, day)
  date.setFullYear(year)
  const exists =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  return exists ? date : new Date(NaN)
}

/**
 * @param {Date | string} value
 * @returns {Date}
 */
function toDate(value) {
  if (value instanceof Date) {
    return value
  }
  if (typeof value !== 'string') {
    throw new TypeError(`Expected a Date or a date string, got ${typeof value}`)
  }
  return dateOnly.test(value) ? parseDateOnly(value) : new Date(value)
}

/**
 * @param {Date | string} value
 * @returns {Date}
 * @throws {TypeError} if the value is neither a Date nor a string
 * @throws {RangeError} if the value is not a valid date
 */
function toValidDate(value) {
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid date: ${value}`)
  }
  return date
}

/**
 * @param {unknown} value
 * @returns {boolean} whether the value is missing: null, undefined or an empty string
 */
const isMissing = (value) =>
  value === null || value === undefined || value === ''

/**
 * Format a date as the GOV.UK style guide writes it, for example
 * '1 February 2023': the day without a leading zero or ordinal, the full month
 * name and no weekday.
 *
 * A missing value (null, undefined or an empty string) gives the placeholder,
 * so a template can show an optional date without a guard. A value that is
 * present but not a date throws, as it is a bug in the caller: a number such
 * as Date.now() is not accepted, so pass new Date(number).
 *
 * It reads the process's local time, so a UTC timestamp on a UTC server can
 * show the previous day to a UK reader just after midnight, and a date alone
 * gives no hint of it. Convert to UK time before calling when the UK date
 * matters.
 *
 * @param {Date | string | null | undefined} value - the date, or an ISO 8601 date string
 * @param {object} [options]
 * @param {string} [options.noValuePlaceholder='–'] - what to return for a missing value
 * @returns {string} the formatted date string, or the placeholder
 * @throws {TypeError} if the value is present but neither a Date nor a string
 * @throws {RangeError} if the value is not a valid date
 */
export function formatDate(value, { noValuePlaceholder = '–' } = {}) {
  if (isMissing(value)) {
    return noValuePlaceholder
  }
  const date = toValidDate(value)

  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
}

// Hand-rolled from the shared month names, not Intl, so the output ('Sep',
// never 'Sept') can't change with the Node build's ICU data. It reads the
// process's local time: callers that need UK time convert before calling.
/**
 * Format a date and time with the full month name, for example
 * '8 September 2026 at 08:35', in the time zone of the running process.
 *
 * Missing and invalid values behave as in formatDate, and so does the time
 * zone caveat: convert a UTC timestamp to UK time first when the UK time
 * matters.
 *
 * @param {Date | string | null | undefined} value - the date, or an ISO 8601 date string
 * @param {object} [options]
 * @param {boolean} [options.shortMonth=false] - abbreviate the month to three letters, '8 Sep 2026 at 08:35'
 * @param {string} [options.noValuePlaceholder='–'] - what to return for a missing value
 * @returns {string} the formatted date and time string, or the placeholder
 * @throws {TypeError} if the value is present but neither a Date nor a string
 * @throws {RangeError} if the value is not a valid date
 */
export function formatDateTime(
  value,
  { shortMonth = false, noValuePlaceholder = '–' } = {}
) {
  if (isMissing(value)) {
    return noValuePlaceholder
  }
  const date = toValidDate(value)

  const monthName = months[date.getMonth()]
  const month = shortMonth ? monthName.slice(0, 3) : monthName
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${date.getDate()} ${month} ${date.getFullYear()} at ${hours}:${minutes}`
}
