/**
 * Flags `object` (or `Object`) as a JSDoc type in `@param`, `@returns` and
 * `@property` tags, so callers get the fields rather than an opaque type. A
 * params container is allowed when its fields are documented as `name.field`,
 * as in `@param {object} params` followed by `@param {string} params.reference`.
 */

import { checkJsdocTags } from './jsdoc-tags.js'

const TAG_PATTERN = /@(param|arg|argument|returns?|property|prop)\b/g
const OBJECT_TYPE_PATTERN = /(^|[^\w.'"$])(object|Object)(?![\w'"$])/
const BARE_OBJECT_TYPES = new Set([
  'object',
  'Object',
  'object=',
  'Object=',
  'object?',
  'Object?'
])
const NAMED_TAGS = new Set(['param', 'arg', 'argument', 'property', 'prop'])

/**
 * A bare `object` param or property is a container when sibling tags document
 * its fields as `name.field`.
 * @param {{ entry: import('./jsdoc-tags.js').TagEntry, entries: import('./jsdoc-tags.js').TagEntry[] }} params - the tag, and every tag in the same block
 * @returns {boolean}
 */
const isDocumentedContainer = ({ entry, entries }) =>
  NAMED_TAGS.has(entry.tag) &&
  BARE_OBJECT_TYPES.has(entry.type.replaceAll(/\s/g, '')) &&
  entry.name !== '' &&
  entries.some((other) => other.name.startsWith(`${entry.name}.`))

/** @type {import('eslint').Rule.RuleModule} */
export const noObjectJsdocType = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow `object` as a JSDoc type unless it is a params container whose fields are documented'
    },
    schema: [],
    messages: {
      objectType:
        '`{{type}}` in @{{tag}} hides the fields. List them, e.g. `{ reference: string }`, or reference a @typedef. A params container is allowed when its fields are documented as `{{name}}.field`.'
    }
  },
  create: (context) =>
    checkJsdocTags({
      context,
      tagPattern: TAG_PATTERN,
      check: ({ entry, entries }) =>
        !OBJECT_TYPE_PATTERN.test(entry.type) ||
        isDocumentedContainer({ entry, entries })
          ? null
          : {
              messageId: 'objectType',
              data: {
                type: entry.type.trim(),
                tag: entry.tag,
                name: entry.name || 'params'
              }
            }
    })
}
