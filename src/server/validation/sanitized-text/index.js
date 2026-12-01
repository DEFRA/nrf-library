import joi from 'joi'

/**
 * @param {string} value
 * @returns {string}
 */
const stripAngleBrackets = (value) =>
  value.replaceAll('<', '').replaceAll('>', '').trim()

/**
 * Free text, trimmed, with angle brackets removed so markup such as a script
 * tag cannot be stored. Two plain character replacements, with no quantifier
 * backtracking, avoid ReDoS on malformed input. The length limit applies to
 * the sanitised text, so it is the limit on what is stored.
 *
 * Text that is only angle brackets sanitises to an empty string, which this
 * accepts: chain `.min(1)` to reject it, before `.required()` for a required
 * field. For an optional field, chain `.allow('')`.
 *
 * @param {number} max - longest text accepted once sanitised
 * @returns {import('joi').StringSchema}
 */
export const sanitizedText = (max) =>
  joi.string().trim().custom(stripAngleBrackets).max(max)
