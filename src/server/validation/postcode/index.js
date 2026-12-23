import joi from 'joi'

export const maxPostcodeLength = 8

// The most of what's typed it reads: room for spaces and punctuation the
// normalising strips, but no more, so a huge value is refused before the
// regexes run.
const maxTypedLength = 50

const tooLongMessage = `Postcode must be ${maxPostcodeLength} characters or fewer`

// "Alphanumeric" as the address pages mean it: letters and digits both, in any order
const hasLettersAndDigits = (value) =>
  /[A-Z]/.test(value) && /[0-9]/.test(value)

/**
 * Normalises the postcode as typed and checks it in the same rule: once a
 * rule fails, Joi runs the next rule on the value as typed, and a form shows
 * every failed rule as its own error summary link.
 * @param {string} value - the trimmed postcode as typed
 * @param {import('joi').CustomHelpers<string>} helpers
 * @returns {string | import('joi').ErrorReport} the normalised postcode
 */
const normalisePostcode = (value, helpers) => {
  // Accept postcodes in any format: strip punctuation, collapse whitespace
  // runs and uppercase. Keep a space only when it sits between the two
  // postcode parts (before the final three characters); strip every other
  // space. Never add or move one.
  const postcode = value
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .toUpperCase()
    .replace(/ (?![A-Z0-9]{3}$)/g, '')

  if (!hasLettersAndDigits(postcode)) {
    return helpers.error('postcode.format')
  }

  return postcode.length > maxPostcodeLength
    ? helpers.error('postcode.tooLong')
    : postcode
}

/**
 * A UK postcode, normalised to uppercase letters and digits with at most the
 * one space before the inward code. Errors are `postcode.format` (no letters
 * or no digits), `postcode.tooLong` (more than 8 characters once normalised)
 * and `string.max` (more than 50 characters as typed); override their
 * messages with `.messages()`, giving `postcode.tooLong` and `string.max` the
 * same message.
 * @type {import('joi').StringSchema}
 */
export const postcodeSchema = joi
  .string()
  .trim()
  .max(maxTypedLength)
  .custom(normalisePostcode)
  .required()
  .messages({
    'postcode.format': 'Enter a full UK postcode',
    'postcode.tooLong': tooLongMessage,
    'string.max': tooLongMessage
  })
