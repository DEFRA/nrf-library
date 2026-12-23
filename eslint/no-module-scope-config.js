/**
 * Flags a `config.get` call that runs at import, because its value is then
 * frozen at first import. A call counts as inside a function when a function
 * encloses it, or when it is a class field's initial value, which runs at
 * construction. A class's static block runs at import, so it is reported.
 */

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression'
])

/**
 * @param {import('eslint').Rule.Node} node - A `config.get` call
 * @returns {boolean} Whether it runs only when a function or constructor does
 */
const isDeferred = (node) => {
  let child = node
  let current = node.parent
  while (current) {
    if (FUNCTION_TYPES.has(current.type)) {
      return true
    }
    if (current.type === 'PropertyDefinition' && current.value === child) {
      return true
    }
    child = current
    current = current.parent
  }
  return false
}

/** @type {import('eslint').Rule.RuleModule} */
export const noModuleScopeConfig = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow reading config outside a function'
    },
    schema: [],
    messages: {
      moduleScope:
        'Read config inside a function: a module-scope read is frozen at first import.'
    }
  },
  create(context) {
    return {
      "CallExpression[callee.type='MemberExpression'][callee.computed=false][callee.object.name='config'][callee.property.name='get']"(
        node
      ) {
        if (!isDeferred(node)) {
          context.report({ node, messageId: 'moduleScope' })
        }
      }
    }
  }
}
