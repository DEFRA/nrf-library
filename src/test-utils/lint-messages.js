import { Linter } from 'eslint'

/**
 * Lints some code as if it were the named file in a repo.
 * @param {{ config: import('eslint').Linter.Config[], code: string, filename: string }} params - the config blocks, the code, and its path from the repo root
 * @returns {string[]} The message of each problem found
 */
export const lintMessages = ({ config, code, filename }) =>
  new Linter().verify(code, config, { filename }).map(({ message }) => message)
