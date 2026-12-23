/**
 * Flags a comment that names a repo file path or a Jira key: paths move and
 * tickets close, so the comment goes stale silently. URLs and JSDoc
 * `import('...')` types are allowed.
 */

const URL_PATTERN = /\bhttps?:\/\/\S+/g
const JSDOC_IMPORT_PATTERN = /import\(\s*['"][^'"]*['"]\s*\)/g
// The file name must start with a letter, digit, underscore or hyphen, so a
// list of extensions such as `.geojson/.kml/.json` isn't read as a path.
const PATH_PATTERN =
  /\b[\w.-]+\/(?:[\w.-]+\/)*[\w-][\w.-]*\.(js|mjs|njk|scss|md|json|py|yml)\b/
const JIRA_KEY_PATTERN = /\bNRF2?-\d+\b/

/**
 * @param {string} text - the text of one comment
 * @returns {'filePath' | 'jiraKey' | null}
 */
const findStaleReference = (text) => {
  const checked = text
    .replaceAll(URL_PATTERN, '')
    .replaceAll(JSDOC_IMPORT_PATTERN, '')
  if (JIRA_KEY_PATTERN.test(checked)) {
    return 'jiraKey'
  }
  if (PATH_PATTERN.test(checked)) {
    return 'filePath'
  }
  return null
}

/** @type {import('eslint').Rule.RuleModule} */
export const noPathOrTicketInComment = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow file paths and Jira keys in comments'
    },
    schema: [],
    messages: {
      filePath:
        'Refer to the module by name, not its file path: paths move and the comment goes stale.',
      jiraKey:
        'Put the reason in the comment, not a Jira key: the ticket is harder to follow and goes out of date.'
    }
  },
  create(context) {
    const { sourceCode } = context

    const checkComments = () => {
      for (const comment of sourceCode.getAllComments()) {
        const messageId = findStaleReference(comment.value)
        if (messageId) {
          context.report({ loc: comment.loc, messageId })
        }
      }
    }

    return { Program: checkComments }
  }
}
