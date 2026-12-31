/**
 * Flags an object shape with 3 or more properties written inline in a
 * `@param`, `@returns` or `@type` tag, so a shape that size is named once in
 * a `@typedef` rather than retyped wherever it's passed. Two-property shapes,
 * such as `{{ text: string, start: number }}`, stay inline.
 */

import { readBracedType } from './no-object-jsdoc-type.js'

const TAG_PATTERN = /@(param|arg|argument|returns?|type)\b/g
const PROPERTY_PATTERN = /^\s*(?:readonly\s+)?['"]?[\w$]+['"]?\??\s*:/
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

/**
 * @param {{ commentText: string, match: RegExpExecArray }} params - the text of one JSDoc block, and a tag TAG_PATTERN found in it
 * @returns {string | null} the tag's type without the comment's leading asterisks, or null when it has no braced type
 */
const typeOfTag = ({ commentText, match }) => {
  const afterTag = match.index + match[0].length
  const typeStart = afterTag + commentText.slice(afterTag).search(/\S/)
  if (typeStart < afterTag || commentText[typeStart] !== '{') {
    return null
  }
  const braced = readBracedType({ text: commentText, start: typeStart })
  return braced ? braced.type.replaceAll(/\n\s*\*/g, '\n') : null
}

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
  create(context) {
    const { sourceCode } = context
    // A JSDoc block's text starts after its opening slash and asterisk
    const blockOpenerLength = '/*'.length

    const checkComments = () => {
      for (const comment of sourceCode.getAllComments()) {
        if (comment.type !== 'Block' || !comment.value.startsWith('*')) {
          continue
        }
        for (const match of comment.value.matchAll(TAG_PATTERN)) {
          const type = typeOfTag({ commentText: comment.value, match })
          if (!type || !hasLargeShape(type)) {
            continue
          }
          const offset = comment.range[0] + blockOpenerLength + match.index
          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(offset),
              end: sourceCode.getLocFromIndex(offset + match[0].length)
            },
            messageId: 'inlineShape'
          })
        }
      }
    }

    return { Program: checkComments }
  }
}
