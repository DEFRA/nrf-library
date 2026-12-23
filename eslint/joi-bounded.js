/**
 * Flags a `joi.string()` chain with nothing bounding it (a max length, a
 * pattern, an allowlist or a format), and a bare `joi.object()` with no keys,
 * so bad input fails validation as a 400 rather than at the insert as a 500.
 * `joi.object({})` stays allowed: it rejects every key.
 *
 * It reads one chain at a time, so it also reports some schemas that are
 * bounded or don't hold stored input: `joi.object().length(0)`, a
 * `joi.object().when()` whose branches give the keys, a `when` branch whose
 * base is bounded (Joi keeps the base's rules), a base bounded later through
 * a variable, `.equal()` (an alias of `valid`), and config schemas. Suppress
 * those rather than rewrite a correct schema to clear the report.
 */

const JOI_NAME = /^joi$/i
const STRING_BOUNDS = new Set([
  'max',
  'length',
  'valid',
  'pattern',
  'regex',
  'email',
  'guid',
  'uuid',
  'isoDate',
  'hostname',
  'uri',
  'hex',
  'ip',
  'domain',
  'isoDuration',
  'base64',
  'dataUri',
  'creditCard'
])
const OBJECT_KEYS = new Set(['keys', 'append', 'pattern'])

/**
 * A method called on a Joi schema, such as `max` in `joi.string().max(5)`.
 * @typedef {object} ChainedCall
 * @property {string} name - The method
 * @property {number} argumentCount - How many arguments it was given
 */

/**
 * Lists the methods chained after a call, e.g. `trim` and `max` for the
 * `joi.string()` in `joi.string().trim().max(5)`.
 * @param {import('estree').CallExpression & { parent?: import('eslint').Rule.Node }} call - A call on Joi
 * @returns {ChainedCall[]} The methods chained after it, in order
 */
const chainedCalls = (call) => {
  const calls = []
  let current = call
  while (
    current.parent?.type === 'MemberExpression' &&
    current.parent.object === current &&
    current.parent.parent?.type === 'CallExpression' &&
    current.parent.parent.callee === current.parent
  ) {
    calls.push({
      name: current.parent.property.name,
      argumentCount: current.parent.parent.arguments.length
    })
    current = current.parent.parent
  }
  return calls
}

/**
 * @param {import('estree').CallExpression} call - A call
 * @returns {string | null} The Joi method called, such as `string` or `object`, else null
 */
const joiType = (call) => {
  const { callee } = call
  if (
    callee.type === 'MemberExpression' &&
    callee.object.type === 'Identifier' &&
    JOI_NAME.test(callee.object.name) &&
    callee.property.type === 'Identifier'
  ) {
    return callee.property.name
  }
  return null
}

/** @type {import('eslint').Rule.RuleModule} */
export const joiBounded = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Require Joi strings to be bounded and Joi objects to declare their keys'
    },
    schema: [],
    messages: {
      unboundedString:
        'Bound this `joi.string()` with a max length, pattern, allowlist or format, to match where it is stored.',
      bareObject:
        'Declare the keys of this `joi.object()`; use `joi.object({})` to accept none.'
    }
  },
  create(context) {
    return {
      CallExpression(node) {
        const type = joiType(node)
        if (type === 'string') {
          const methods = chainedCalls(node)
          if (!methods.some(({ name }) => STRING_BOUNDS.has(name))) {
            context.report({ node, messageId: 'unboundedString' })
          }
        }
        if (type === 'object' && node.arguments.length === 0) {
          // keys() and append() with nothing declare no keys.
          const methods = chainedCalls(node)
          const declaresKeys = methods.some(
            ({ name, argumentCount }) =>
              OBJECT_KEYS.has(name) && argumentCount > 0
          )
          if (!declaresKeys) {
            context.report({ node, messageId: 'bareObject' })
          }
        }
      }
    }
  }
}
