/**
 * Wraps JSDoc lines in a block above an exported function, for a lint rule's cases.
 * @param {string} jsdoc - The block's lines, each starting ` * `
 * @returns {string} The module's code
 */
export const jsdocFunction = (jsdoc) =>
  `/**\n${jsdoc}\n */\nexport const f = () => {}\n`
