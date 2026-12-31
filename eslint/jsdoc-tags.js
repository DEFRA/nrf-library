/**
 * Reads the braced types of JSDoc tags, for the team's rules that check them.
 */

const NAME_PATTERN = /^\s*\[?([\w.$]+)/

/**
 * @typedef {{ tag: string, type: string, name: string, index: number }} TagEntry
 */

/**
 * @typedef {{ messageId: string, data?: Record<string, string> }} TagProblem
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
 * @param {{ commentText: string, match: RegExpExecArray }} params - the text of one JSDoc block, and a tag found in it
 * @returns {TagEntry | null} null when the tag has no braced type
 */
export const parseTag = ({ commentText, match }) => {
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
 * @typedef {object} TagCheck
 * @property {import('eslint').Rule.RuleContext} context - The rule's context
 * @property {RegExp} tagPattern - The global pattern of the tags to read, capturing the tag's name
 * @property {(tags: { entry: TagEntry, entries: TagEntry[] }) => TagProblem | null} check - What to report for a tag, given every tag in its block
 */

/**
 * Reports each tag in a file's JSDoc blocks that `check` finds a problem with,
 * at the tag's `@name`.
 * @param {TagCheck} params - The rule's context, tags and check
 * @returns {import('eslint').Rule.RuleListener} The rule's visitors
 */
export const checkJsdocTags = ({ context, tagPattern, check }) => {
  const { sourceCode } = context
  // A JSDoc block's text starts after its opening slash and asterisk
  const blockOpenerLength = '/*'.length

  const checkComments = () => {
    for (const comment of sourceCode.getAllComments()) {
      if (comment.type !== 'Block' || !comment.value.startsWith('*')) {
        continue
      }
      const entries = [...comment.value.matchAll(tagPattern)]
        .map((match) => parseTag({ commentText: comment.value, match }))
        .filter(Boolean)
      for (const entry of entries) {
        const problem = check({ entry, entries })
        if (!problem) {
          continue
        }
        const offset = comment.range[0] + blockOpenerLength + entry.index
        context.report({
          loc: {
            start: sourceCode.getLocFromIndex(offset),
            end: sourceCode.getLocFromIndex(offset + `@${entry.tag}`.length)
          },
          ...problem
        })
      }
    }
  }

  return { Program: checkComments }
}
