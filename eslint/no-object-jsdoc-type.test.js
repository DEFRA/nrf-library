import { noObjectJsdocType } from './no-object-jsdoc-type.js'
import { jsdocFunction } from '../src/test-utils/jsdoc-function.js'
import { ruleTester } from '../src/test-utils/rule-tester.js'

const objectTypeError = { messageId: 'objectType' }

ruleTester.run('no-object-jsdoc-type', noObjectJsdocType, {
  valid: [
    jsdocFunction(' * @param {{ reference: string }} params'),
    jsdocFunction(
      ' * @param {object} params\n * @param {string} params.reference'
    ),
    jsdocFunction(
      ' * @param {object} [params]\n * @param {string} [params.reference]'
    ),
    jsdocFunction(" * @returns {import('./quote.js').Quote}"),
    jsdocFunction(' * @returns {Promise<UserRow | undefined>}'),
    jsdocFunction(' * @typedef {object} UserRow\n * @property {string} id'),
    jsdocFunction(
      ' * Reads Object.keys of the session.\n * @param {string} key'
    ),
    jsdocFunction(' * @param {{ a: { b: { c: string } } }} params'),
    jsdocFunction(
      ' * @returns {{\n *   init: () => void,\n *   get: () => string\n * }} namespace functions'
    ),
    '/* @param {object} notJsdoc */\nexport const g = 1\n'
  ],
  invalid: [
    {
      code: jsdocFunction(' * @param {object} row - raw DB row'),
      errors: [objectTypeError]
    },
    {
      code: jsdocFunction(' * @returns {Promise<object | undefined>} the row'),
      errors: [objectTypeError]
    },
    {
      code: jsdocFunction(
        ' * @param {object} params\n * @param {object} params.existing'
      ),
      errors: [objectTypeError]
    },
    {
      code: jsdocFunction(
        ' * @typedef {object} Quote\n * @property {object} address'
      ),
      errors: [objectTypeError]
    },
    {
      code: jsdocFunction(' * @param {Array<Object>} rows'),
      errors: [objectTypeError]
    },
    {
      code: jsdocFunction(' * @param {{ a: { b: { c: object } } }} params'),
      errors: [objectTypeError]
    },
    {
      code: jsdocFunction(
        ' * @returns {{\n *   get: () => object | null\n * }} namespace functions'
      ),
      errors: [objectTypeError]
    }
  ]
})
