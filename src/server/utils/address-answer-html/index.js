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
 * The address answer as one line per saved value, blank lines dropped. Each
 * line is escaped: only the joining br tags are markup, so user-controlled
 * values never reach the template unescaped.
 * @param {{ addressLine1?: string, addressLine2?: string, townOrCity?: string, county?: string, postcode?: string }} [address]
 * @returns {string} html for the summary list value
 */
export const addressAnswerHtml = (address) =>
  [
    address?.addressLine1,
    address?.addressLine2,
    address?.townOrCity,
    address?.county,
    address?.postcode
  ]
    .filter(Boolean)
    .map(escapeHtml)
    .join('<br>')
