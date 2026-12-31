import { Linter } from 'eslint'

/**
 * Some code to lint, and the config and file to lint it as.
 * @typedef {object} LintTarget
 * @property {import('eslint').Linter.Config[]} config - the config blocks
 * @property {string} code - the code
 * @property {string} filename - its path from the repo root
 */

/**
 * Lints some code as if it were the named file in a repo.
 * @param {LintTarget} params - the code, and the config and file to lint it as
 * @returns {string[]} The message of each problem found
 */
export const lintMessages = ({ config, code, filename }) =>
  new Linter().verify(code, config, { filename }).map(({ message }) => message)
