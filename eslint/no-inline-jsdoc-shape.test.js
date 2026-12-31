import { noInlineJsdocShape } from './no-inline-jsdoc-shape.js'
import { ruleTester } from '../src/test-utils/rule-tester.js'

const inlineShapeError = { messageId: 'inlineShape' }

const fn = (jsdoc) => `/**\n${jsdoc}\n */\nexport const f = () => {}\n`

ruleTester.run('no-inline-jsdoc-shape', noInlineJsdocShape, {
  valid: [
    fn(' * @param {{ text: string, start: number }} params'),
    fn(' * @returns {{ type: string, end: number } | null} the type'),
    fn(' * @param {Quote} quote'),
    fn(
      ' * @typedef {{ id: string, name: string, email: string }} User\n * @param {User} user'
    ),
    fn(
      ' * @typedef {object} User\n * @property {{ a: string, b: string, c: string }} address'
    ),
    fn(
      ' * @param {{ check: (a: string, b: number, c: boolean) => void, name: string }} params'
    ),
    fn(' * @param {{ a: { b: string, c: string }, d: string }} params'),
    '/* @param {{ a: string, b: string, c: string }} notJsdoc */\nexport const g = 1\n'
  ],
  invalid: [
    {
      code: fn(' * @param {{ id: string, name: string, email: string }} user'),
      errors: [inlineShapeError]
    },
    {
      code: fn(
        ' * @returns {Promise<{ id: string, name: string, email: string }>} the user'
      ),
      errors: [inlineShapeError]
    },
    {
      code: fn(' * @type {{ a: string; b: string; c: string }}'),
      errors: [inlineShapeError]
    },
    {
      code: fn(
        ' * @returns {{\n *   init: () => void,\n *   get: () => string,\n *   clear: () => void\n * }} namespace functions'
      ),
      errors: [inlineShapeError]
    },
    {
      code: fn(' * @param {{ a: { b: string, c: string, d: string } }} params'),
      errors: [inlineShapeError]
    },
    {
      code: fn(' * @arg {{ a?: string, b: string, c: string }} params'),
      errors: [inlineShapeError]
    }
  ]
})
