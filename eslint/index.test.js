import { nrfLintConfig } from './index.js'
import { lintMessages } from '../src/test-utils/lint-messages.js'

const config = nrfLintConfig({ mocks: 'reset', routePaths: true })

const logContextMessage =
  'Pass an ECS context object first: `logger.info({ event: { action } }, message)`'
const logErrorMessage = '`logger.error(error, message)`'
const configMessage =
  'Read config inside a function: a module-scope read is frozen at first import.'
const formatterMessage = "Use `nrf-library`'s `format*` helpers"
const mswMessage = 'Simulate HTTP with MSW'

describe('nrfLintConfig', () => {
  it('reads config at module scope only in source', () => {
    expect(
      lintMessages({
        config,
        code: "const a = config.get('a')",
        filename: 'src/a.test.js'
      })
    ).toEqual([])
  })

  it("turns on the team's own rules", () => {
    const [first] = nrfLintConfig({ mocks: 'reset' })

    expect(Object.keys(first.rules)).toEqual(
      expect.arrayContaining([
        'local/joi-bounded',
        'local/no-inline-jsdoc-shape',
        'local/no-object-jsdoc-type',
        'local/no-path-or-ticket-in-comment'
      ])
    )
    expect(Object.keys(first.plugins.local.rules)).toEqual([
      'joi-bounded',
      'no-inline-jsdoc-shape',
      'no-module-scope-config',
      'no-object-jsdoc-type',
      'no-path-or-ticket-in-comment'
    ])
  })

  it.each([
    [
      'a logger message with no context',
      "logger.info('Saved')",
      logContextMessage
    ],
    ['a lone error message, once', "logger.error('Failed')", logErrorMessage],
    ['an error with no message', 'logger.error(error)', logErrorMessage],
    ['a module-scope config read', "const a = config.get('a')", configMessage],
    [
      'a module-scope config read passed as an argument',
      "const tracing = createRequestTracing(config.get('tracing.header'))",
      configMessage
    ],
    ['a local date formatter', 'date.toLocaleDateString()', formatterMessage],
    [
      'a local number formatter',
      "new Intl.NumberFormat('en-GB')",
      `'Intl.NumberFormat' is restricted from being used. ${formatterMessage}`
    ]
  ])('reports %s in source', (_name, code, message) => {
    expect(lintMessages({ config, code, filename: 'src/a.js' })).toEqual([
      message
    ])
  })

  it.each([
    ['a logger call with context', "logger.info({ event: {} }, 'Saved')"],
    ['an error with a message', "logger.error(error, 'Failed')"],
    ['a config read in a function', "const a = () => config.get('a')"],
    ['an ISO date', 'date.toISOString()']
  ])('allows %s in source', (_name, code) => {
    expect(lintMessages({ config, code, filename: 'src/a.js' })).toEqual([])
  })

  it.each([
    [
      'a statusCodes expectation',
      'expect(statusCode).toBe(statusCodes.ok)',
      'Assert the literal status code'
    ],
    ['test rather than it', "test('a', () => {})", 'Use `it`'],
    [
      'test.each rather than it.each',
      "test.each([1])('a %s', () => {})",
      'Use `it`'
    ],
    ['test.skip rather than it.skip', "test.skip('a', () => {})", 'Use `it`'],
    [
      'a routePath import',
      "import { routePath } from './route-path.js'",
      "'routePath' import from './route-path.js' is restricted from being used by a pattern. Assert the literal path"
    ],
    [
      'clearing mocks vitest already resets',
      'vi.clearAllMocks()',
      "'vi.clearAllMocks' is restricted from being used. vitest.config.js already resets mocks between tests"
    ],
    ['a spy on global fetch', "vi.spyOn(global, 'fetch')", mswMessage],
    ['a spy on globalThis fetch', "vi.spyOn(globalThis, 'fetch')", mswMessage],
    ['a stubbed global fetch', "vi.stubGlobal('fetch', vi.fn())", mswMessage],
    ['a fetch assigned on global', 'global.fetch = vi.fn()', mswMessage],
    [
      'a fetch assigned on globalThis',
      'globalThis.fetch = vi.fn()',
      mswMessage
    ],
    ['a mocked Wreck', "vi.mock('@hapi/wreck')", mswMessage],
    ['a spy on Wreck', "vi.spyOn(Wreck, 'get')", mswMessage],
    [
      'a stubbed config read',
      "vi.spyOn(config, 'get')",
      'Change config with config.set and restore it'
    ],
    [
      'a config read assigned',
      'config.get = vi.fn()',
      'Change config with config.set and restore it'
    ]
  ])('reports %s in tests', (_name, code, message) => {
    expect(lintMessages({ config, code, filename: 'src/a.test.js' })).toEqual([
      message
    ])
  })

  it.each([
    ['a literal status code', 'expect(statusCode).toBe(200)'],
    ['it', "it('a', () => {})"],
    ['it.each', "it.each([1])('a %s', () => {})"],
    [
      'another import from a route path module',
      "import { a } from './route-path.js'"
    ],
    ['restoring mocks', 'vi.restoreAllMocks()'],
    ['a spy on another global', "vi.spyOn(globalThis, 'setTimeout')"],
    ['a config change', "config.set('a', 1)"]
  ])('allows %s in tests', (_name, code) => {
    expect(lintMessages({ config, code, filename: 'src/a.test.js' })).toEqual(
      []
    )
  })

  it('holds test helpers to the test conventions', () => {
    expect(
      lintMessages({
        config,
        code: 'vi.resetAllMocks()',
        filename: 'src/test-utils/a.js'
      })
    ).toEqual([
      "'vi.resetAllMocks' is restricted from being used. vitest.config.js already resets mocks between tests"
    ])
  })

  it('refuses only clearing mocks when vitest clears them', () => {
    expect(
      lintMessages({
        config: nrfLintConfig({ mocks: 'clear' }),
        code: 'vi.clearAllMocks()\nvi.resetAllMocks()',
        filename: 'src/a.test.js'
      })
    ).toEqual([
      "'vi.clearAllMocks' is restricted from being used. vitest.config.js already clears mocks between tests"
    ])
  })

  it('allows routePath imports in a repo without routePath modules', () => {
    expect(
      lintMessages({
        config: nrfLintConfig({ mocks: 'reset' }),
        code: "import { routePath } from './route-path.js'",
        filename: 'src/a.test.js'
      })
    ).toEqual([])
  })

  it('throws on a mocks setting it does not know', () => {
    expect(() => nrfLintConfig({ mocks: 'resets' })).toThrow(
      `nrfLintConfig: mocks must be 'reset' or 'clear', not "resets"`
    )
  })
})
