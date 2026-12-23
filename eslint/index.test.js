import { nrfLintConfig, nrfPlugin } from './index.js'

/**
 * @param {import('eslint').Linter.Config[]} config - The config blocks
 * @returns {import('eslint').Linter.Config} The block for test files
 */
const testBlock = (config) =>
  config.find(({ files }) => files?.includes('**/*.test.js'))

describe('nrfLintConfig', () => {
  it("turns on the team's own rules", () => {
    const [first] = nrfLintConfig({ mocks: 'reset' })

    expect(first.plugins.local).toBe(nrfPlugin)
    expect(Object.keys(first.rules)).toEqual(
      expect.arrayContaining(
        Object.keys(nrfPlugin.rules).map((name) => `local/${name}`)
      )
    )
  })

  it('refuses both mock clearing calls when vitest resets mocks, and only clearing when it clears them', () => {
    const refused = (mocks) =>
      testBlock(nrfLintConfig({ mocks }))
        .rules['no-restricted-properties'].slice(1)
        .map(({ property }) => property)

    expect(refused('reset')).toEqual(['clearAllMocks', 'resetAllMocks'])
    expect(refused('clear')).toEqual(['clearAllMocks'])
  })

  it('keeps routePath imports out of tests only in a repo that has them', () => {
    const imports = (routePaths) =>
      testBlock(nrfLintConfig({ mocks: 'reset', routePaths })).rules[
        'no-restricted-imports'
      ]

    expect(imports(true)[1].patterns[0].importNames).toEqual(['routePath'])
    expect(imports(false)).toBeUndefined()
  })
})
