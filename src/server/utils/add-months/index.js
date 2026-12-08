/**
 * Add whole months to a date, keeping the day of the month where the target
 * month has it and otherwise using the target month's last day, so 31 Aug plus
 * 6 months is 28 Feb rather than 3 Mar. Works in the time zone of the running
 * process.
 *
 * @param {Date | string} value - the date, or an ISO 8601 date string
 * @param {number} months - whole months to add; negative subtracts
 * @returns {Date} a new date, with the time of day unchanged
 * @throws {RangeError} if the value is not a valid date or months is not an integer
 */
export function addMonths(value, months) {
  const date = new Date(
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value
  )
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid date: ${value}`)
  }
  if (!Number.isInteger(months)) {
    throw new RangeError(`Months must be an integer: ${months}`)
  }

  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  date.setDate(Math.min(day, lastDay))
  return date
}
