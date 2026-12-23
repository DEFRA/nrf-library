/**
 * The team's lint rules and shared settings, for each repo's
 * eslint.config.js. Plain code only: each repo brings its own neostandard and
 * plugins, so nothing here becomes a runtime dependency of the services.
 *
 * import { nrfLintConfig } from '@defra/nrf-library/eslint'
 * export default [...neostandard(...), ...nrfLintConfig({ mocks: 'reset' })]
 */

import { joiBounded } from './joi-bounded.js'
import { noObjectJsdocType } from './no-object-jsdoc-type.js'
import { noPathOrTicketInComment } from './no-path-or-ticket-in-comment.js'

/** The team's own rules, used as `local/<rule>`. */
export const nrfPlugin = {
  rules: {
    'joi-bounded': joiBounded,
    'no-object-jsdoc-type': noObjectJsdocType,
    'no-path-or-ticket-in-comment': noPathOrTicketInComment
  }
}

const testFiles = ['**/*.test.js']

const logContextMessage =
  'Pass an ECS context object first: `logger.info({ event: { action } }, message)`'
const logErrorMessage = '`logger.error(error, message)`'
const configMessage =
  'Read config inside a function: a module-scope read is frozen at first import.'
const formatterMessage = "Use `nrf-library`'s `format*` helpers"

const stringArgument = '[arguments.0.type=/^(Literal|TemplateLiteral)$/]'
const configGet =
  "CallExpression[callee.object.name='config'][callee.property.name='get']"

// A later block's `no-restricted-syntax` replaces an earlier one's, so every
// block spreads these shared selectors rather than listing its own alone.
const loggerSelectors = [
  '[callee.object.name=/logger$/i]',
  "[callee.object.property.name='logger']"
].flatMap((loggerCallee) => [
  {
    selector: `CallExpression${loggerCallee}[callee.property.name=/^(info|warn|debug)$/]${stringArgument}`,
    message: logContextMessage
  },
  {
    selector: `CallExpression${loggerCallee}[callee.property.name='error']${stringArgument}`,
    message: logErrorMessage
  },
  {
    selector: `CallExpression${loggerCallee}[callee.property.name='error'][arguments.length=1]`,
    message: logErrorMessage
  }
])

const sourceSelectors = [
  ...loggerSelectors,
  {
    selector: `Program > VariableDeclaration > VariableDeclarator > ${configGet}`,
    message: configMessage
  },
  {
    selector: `Program > ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ${configGet}`,
    message: configMessage
  },
  {
    selector:
      'CallExpression[callee.property.name=/^toLocale(Date|Time)?String$/]',
    message: formatterMessage
  }
]

const testSelectors = [
  ...loggerSelectors,
  {
    selector:
      "CallExpression[callee.property.name=/^(toBe|toEqual|toStrictEqual)$/] > MemberExpression[object.name='statusCodes']",
    message: 'Assert the literal status code'
  },
  {
    selector: "CallExpression[callee.name='test']",
    message: 'Use `it`'
  }
]

/**
 * A call no-restricted-properties refuses, such as `vi.clearAllMocks`.
 * @typedef {object} RestrictedCall
 * @property {string} object - What it's called on, such as vi
 * @property {string} property - The method, such as clearAllMocks
 * @property {string} message - Why not, and what to do instead
 */

/**
 * What a repo's tests may not call, given what its vitest.config.js already
 * does between tests: `mockReset` resets and clears mocks, `clearMocks` only
 * clears them.
 * @param {'reset' | 'clear'} mocks - What the repo's vitest.config.js sets
 * @returns {RestrictedCall[]} The restricted calls
 */
const mockRestrictions = (mocks) =>
  mocks === 'reset'
    ? ['clearAllMocks', 'resetAllMocks'].map((property) => ({
        object: 'vi',
        property,
        message: 'vitest.config.js already resets mocks between tests'
      }))
    : [
        {
          object: 'vi',
          property: 'clearAllMocks',
          message: 'vitest.config.js already clears mocks between tests'
        }
      ]

/** Tests assert a page's path as written, so a typo in a route can't pass unseen. */
const routePathImports = {
  patterns: [
    {
      group: ['**/route-path.js', '**/routes.js'],
      importNames: ['routePath'],
      message: 'Assert the literal path'
    }
  ]
}

/**
 * The team's shared lint settings for a service: its own rules everywhere,
 * logging, config and formatter checks in source, and test conventions.
 * Existing violations go in the repo's eslint-suppressions.json.
 * @param {{ mocks: 'reset' | 'clear', routePaths?: boolean }} repo - What the repo's vitest.config.js does with mocks between tests, and whether it has routePath modules its tests mustn't import
 * @returns {import('eslint').Linter.Config[]} The config blocks, to spread after neostandard's
 */
export const nrfLintConfig = ({ mocks, routePaths = false }) => [
  {
    plugins: { local: nrfPlugin },
    rules: {
      'local/no-object-jsdoc-type': 'error',
      'local/no-path-or-ticket-in-comment': 'error',
      'local/joi-bounded': 'error',
      'no-restricted-syntax': ['error', ...loggerSelectors]
    }
  },
  {
    files: ['src/**/*.js'],
    ignores: [...testFiles, 'src/test-utils/**'],
    rules: {
      'no-restricted-syntax': ['error', ...sourceSelectors],
      'no-restricted-properties': [
        'error',
        {
          object: 'Intl',
          property: 'DateTimeFormat',
          message: formatterMessage
        },
        { object: 'Intl', property: 'NumberFormat', message: formatterMessage }
      ]
    }
  },
  {
    files: testFiles,
    rules: {
      'no-restricted-syntax': ['error', ...testSelectors],
      ...(routePaths && {
        'no-restricted-imports': ['error', routePathImports]
      }),
      'no-restricted-properties': ['error', ...mockRestrictions(mocks)]
    }
  }
]
