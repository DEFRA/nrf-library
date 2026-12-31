/**
 * Flags `object` (or `Object`) as a JSDoc type in `@param`, `@returns` and
 * `@property` tags, so callers get the fields rather than an opaque type. A
 * params container is allowed when its fields are documented as `name.field`,
 * as in `@param {object} params` followed by `@param {string} params.reference`.
 */

const TAG_PATTERN = /@(param|arg|argument|returns?|property|prop)\b/g
const NAME_PATTERN = /^\s*\[?([\w.$]+)/
const OBJECT_TYPE_PATTERN = /(^|[^\w.'"$])(object|Object)(?![\w'"$])/
const BARE_OBJECT_TYPES = new Set([
  'object',
  'Object',
  'object=',
  'Object=',
  'object?',
  'Object?'
])
const NAMED_TAGS = new Set(['param', 'arg', 'argument', 'property', 'prop'])

/**
 * @typedef {{ tag: string, type: string, name: string, index: number }} TagEntry
 */

/**
 * Reads a JSDoc type from the brace at `start` to its matching brace, so
 * nested shapes such as `{{ a: { b: string } }}` are read whole.
 * @param {{ text: string, start: number }} params - the text, and the index of the opening brace
 * @returns {{ type: string, end: number } | null} the type and the index after its closing brace
 */
export const readBracedType = ({ text, start }) => {
  const depthChange = { '{': 1, '}': -1 }
  let depth = 0
  for (let index = start; index < text.length; index++) {
    depth += depthChange[text[index]] ?? 0
    if (depth === 0) {
      return { type: text.slice(start + 1, index), end: index + 1 }
    }
  }
  return null
}

/**
 * @param {{ commentText: string, match: RegExpExecArray }} params - the text of one JSDoc block, and a tag TAG_PATTERN found in it
 * @returns {TagEntry | null} null when the tag has no braced type
 */
const parseTag = ({ commentText, match }) => {
  const [tagText, tag] = match
  const afterTag = match.index + tagText.length
  const typeStart = afterTag + commentText.slice(afterTag).search(/\S/)
  if (typeStart < afterTag || commentText[typeStart] !== '{') {
    return null
  }
  const braced = readBracedType({ text: commentText, start: typeStart })
  if (!braced) {
    return null
  }
  const [, name = ''] = NAME_PATTERN.exec(commentText.slice(braced.end)) ?? []
  return { tag, type: braced.type, name, index: match.index }
}

/**
 * @param {string} commentText - the text of one JSDoc block
 * @returns {TagEntry[]}
 */
const parseTags = (commentText) =>
  [...commentText.matchAll(TAG_PATTERN)]
    .map((match) => parseTag({ commentText, match }))
    .filter(Boolean)

/**
 * A bare `object` param or property is a container when sibling tags document
 * its fields as `name.field`.
 * @param {{ entry: TagEntry, entries: TagEntry[] }} params - the tag, and every tag in the same block
 * @returns {boolean}
 */
const isDocumentedContainer = ({ entry, entries }) =>
  NAMED_TAGS.has(entry.tag) &&
  BARE_OBJECT_TYPES.has(entry.type.replaceAll(/\s/g, '')) &&
  entry.name !== '' &&
  entries.some((other) => other.name.startsWith(`${entry.name}.`))

/** @type {import('eslint').Rule.RuleModule} */
export const noObjectJsdocType = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow `object` as a JSDoc type unless it is a params container whose fields are documented'
    },
    schema: [],
    messages: {
      objectType:
        '`{{type}}` in @{{tag}} hides the fields. List them, e.g. `{ reference: string }`, or reference a @typedef. A params container is allowed when its fields are documented as `{{name}}.field`.'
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
        const entries = parseTags(comment.value)
        for (const entry of entries) {
          if (
            !OBJECT_TYPE_PATTERN.test(entry.type) ||
            isDocumentedContainer({ entry, entries })
          ) {
            continue
          }
          const offset = comment.range[0] + blockOpenerLength + entry.index
          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(offset),
              end: sourceCode.getLocFromIndex(offset + `@${entry.tag}`.length)
            },
            messageId: 'objectType',
            data: {
              type: entry.type.trim(),
              tag: entry.tag,
              name: entry.name || 'params'
            }
          })
        }
      }
    }

    return { Program: checkComments }
  }
}
