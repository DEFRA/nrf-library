// The five characters lodash's escape covers. & goes first so the entities
// added for the others are not escaped again.
const htmlEntities = [
  ['&', '&amp;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
  ['"', '&quot;'],
  ["'", '&#39;']
]

/**
 * @param {string} text
 * @returns {string} the text with its html special characters escaped
 */
const escapeHtml = (text) =>
  htmlEntities.reduce(
    (escaped, [character, entity]) => escaped.replaceAll(character, entity),
    String(text)
  )

/**
 * @typedef {object} Address
 * @property {string | null} [addressLine1]
 * @property {string | null} [addressLine2]
 * @property {string | null} [townOrCity]
 * @property {string | null} [county]
 * @property {string | null} [postcode]
 */

/**
 * The request to use address, one value per line with blank values dropped.
 *
 * By default the lines are html for a summary list value: each is escaped and
 * only the joining br tags are markup, so user-controlled values never reach
 * the template unescaped. With `singleLine` the parts are plain text joined by
 * commas, which is not escaped, so a template must escape it (Nunjucks
 * autoescape does).
 * @param {Address | null} [address]
 * @param {{ singleLine?: boolean }} [options]
 * @returns {string} the address, or an empty string when there is none
 */
export const formatAddress = (address, { singleLine = false } = {}) => {
  const lines = [
    address?.addressLine1,
    address?.addressLine2,
    address?.townOrCity,
    address?.county,
    address?.postcode
  ].filter(Boolean)

  return singleLine ? lines.join(', ') : lines.map(escapeHtml).join('<br>')
}
