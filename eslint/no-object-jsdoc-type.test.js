import { RuleTester } from 'eslint'
import { noObjectJsdocType } from './no-object-jsdoc-type.js'

const objectTypeError = { messageId: 'objectType' }

const ruleTester = new RuleTester({
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module' }
})

const fn = (jsdoc) => `/**\n${jsdoc}\n */\nexport const f = () => {}\n`

ruleTester.run('no-object-jsdoc-type', noObjectJsdocType, {
  valid: [
    fn(' * @param {{ reference: string }} params'),
    fn(' * @param {object} params\n * @param {string} params.reference'),
    fn(' * @param {object} [params]\n * @param {string} [params.reference]'),
    fn(" * @returns {import('./quote.js').Quote}"),
    fn(' * @returns {Promise<UserRow | undefined>}'),
    fn(' * @typedef {object} UserRow\n * @property {string} id'),
    fn(' * Reads Object.keys of the session.\n * @param {string} key'),
    fn(' * @param {{ a: { b: { c: string } } }} params'),
    fn(
      ' * @returns {{\n *   init: () => void,\n *   get: () => string\n * }} namespace functions'
    ),
    '/* @param {object} notJsdoc */\nexport const g = 1\n'
  ],
  invalid: [
    {
      code: fn(' * @param {object} row - raw DB row'),
      errors: [objectTypeError]
    },
    {
      code: fn(' * @returns {Promise<object | undefined>} the row'),
      errors: [objectTypeError]
    },
    {
      code: fn(' * @param {object} params\n * @param {object} params.existing'),
      errors: [objectTypeError]
    },
    {
      code: fn(' * @typedef {object} Quote\n * @property {object} address'),
      errors: [objectTypeError]
    },
    {
      code: fn(' * @param {Array<Object>} rows'),
      errors: [objectTypeError]
    },
    {
      code: fn(' * @param {{ a: { b: { c: object } } }} params'),
      errors: [objectTypeError]
    },
    {
      code: fn(
        ' * @returns {{\n *   get: () => object | null\n * }} namespace functions'
      ),
      errors: [objectTypeError]
    }
  ]
})
