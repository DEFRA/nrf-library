import { noInlineJsdocShape } from './no-inline-jsdoc-shape.js'
import { jsdocFunction } from '../src/test-utils/jsdoc-function.js'
import { ruleTester } from '../src/test-utils/rule-tester.js'

const inlineShapeError = { messageId: 'inlineShape' }

ruleTester.run('no-inline-jsdoc-shape', noInlineJsdocShape, {
  valid: [
    jsdocFunction(' * @param {{ text: string, start: number }} params'),
    jsdocFunction(
      ' * @returns {{ type: string, end: number } | null} the type'
    ),
    jsdocFunction(' * @param {Quote} quote'),
    jsdocFunction(
      ' * @typedef {{ id: string, name: string, email: string }} User\n * @param {User} user'
    ),
    jsdocFunction(
      ' * @typedef {object} User\n * @property {{ a: string, b: string, c: string }} address'
    ),
    jsdocFunction(
      ' * @param {{ check: (a: string, b: number, c: boolean) => void, name: string }} params'
    ),
    jsdocFunction(
      ' * @param {{ a: { b: string, c: string }, d: string }} params'
    ),
    '/* @param {{ a: string, b: string, c: string }} notJsdoc */\nexport const g = 1\n'
  ],
  invalid: [
    {
      code: jsdocFunction(
        ' * @param {{ id: string, name: string, email: string }} user'
      ),
      errors: [inlineShapeError]
    },
    {
      code: jsdocFunction(
        ' * @returns {Promise<{ id: string, name: string, email: string }>} the user'
      ),
      errors: [inlineShapeError]
    },
    {
      code: jsdocFunction(' * @type {{ a: string; b: string; c: string }}'),
      errors: [inlineShapeError]
    },
    {
      code: jsdocFunction(
        ' * @returns {{\n *   init: () => void,\n *   get: () => string,\n *   clear: () => void\n * }} namespace functions'
      ),
      errors: [inlineShapeError]
    },
    {
      code: jsdocFunction(
        ' * @param {{ a: { b: string, c: string, d: string } }} params'
      ),
      errors: [inlineShapeError]
    },
    {
      code: jsdocFunction(
        ' * @arg {{ a?: string, b: string, c: string }} params'
      ),
      errors: [inlineShapeError]
    },
    {
      code: jsdocFunction(
        " * @param {{ 'x-api-key': string, 'x-cdp-id': string, 'content-type': string }} headers"
      ),
      errors: [inlineShapeError]
    },
    {
      code: jsdocFunction(
        ' * @returns {{ get(): string, set(v: string): void, clear(): void }} store'
      ),
      errors: [inlineShapeError]
    }
  ]
})
