/**
 * Flags an object shape with 3 or more properties written inline in a
 * `@param`, `@returns` or `@type` tag, so a shape that size is named once in
 * a `@typedef` rather than retyped wherever it's passed. Two-property shapes,
 * such as `{{ text: string, start: number }}`, stay inline.
 */

import { checkJsdocTags, readBracedType } from './jsdoc-tags.js'

const TAG_PATTERN = /@(param|arg|argument|returns?|type)\b/g
// A plain, quoted or optional key, or a method signature
const PROPERTY_PATTERN =
  /^\s*(?:readonly\s+)?(?:'[^']*'|"[^"]*"|[\w$]+)\??\s*[:(]/
const MAX_INLINE_PROPERTIES = 2
const OPENERS = new Set(['{', '(', '[', '<'])
const CLOSERS = new Set(['}', ')', ']', '>'])
const SEPARATORS = new Set([',', ';', '\n'])

/**
 * @param {string} body - The text between an object shape's braces
 * @returns {number} How many properties the shape has at its own level
 */
const countProperties = (body) => {
  let depth = 0
  let count = 0
  let entry = ''
  // An arrow's `>` isn't a closing bracket
  for (const char of body.replaceAll('=>', '-')) {
    if (OPENERS.has(char)) depth++
    if (CLOSERS.has(char)) depth--
    if (depth === 0 && SEPARATORS.has(char)) {
      count += PROPERTY_PATTERN.test(entry) ? 1 : 0
      entry = ''
    } else {
      entry += char
    }
  }
  return count + (PROPERTY_PATTERN.test(entry) ? 1 : 0)
}

/**
 * @param {string} type - A JSDoc type, without its outer braces or the comment's leading asterisks
 * @returns {boolean} Whether any object shape in it, nested ones included, has more properties than may stay inline
 */
const hasLargeShape = (type) =>
  [...type.matchAll(/\{/g)].some(({ index }) => {
    const braced = readBracedType({ text: type, start: index })
    return braced && countProperties(braced.type) > MAX_INLINE_PROPERTIES
  })

/** @type {import('eslint').Rule.RuleModule} */
export const noInlineJsdocShape = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow an inline JSDoc object shape with 3 or more properties in @param, @returns or @type'
    },
    schema: [],
    messages: {
      inlineShape: 'Name this shape in a `@typedef`'
    }
  },
  create: (context) =>
    checkJsdocTags({
      context,
      tagPattern: TAG_PATTERN,
      check: ({ entry }) =>
        hasLargeShape(entry.type.replaceAll(/\n\s*\*/g, '\n'))
          ? { messageId: 'inlineShape' }
          : null
    })
}
