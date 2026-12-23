import neostandard from 'neostandard'
import { nrfLintConfig } from './eslint/index.js'

export default [
  ...neostandard({
    env: ['node', 'vitest'],
    ignores: [...neostandard.resolveIgnoresFromGitignore()],
    noJsx: true,
    noStyle: true
  }),
  {
    languageOptions: {
      globals: {
        window: 'readonly',
        document: 'readonly',
        XMLHttpRequest: 'readonly',
        SwaggerUIBundle: 'readonly',
        SwaggerUIStandalonePreset: 'readonly'
      }
    },
    rules: {}
  },
  // The team's rules and shared settings, which the services use through
  // @defra/nrf-library/eslint too.
  ...nrfLintConfig({ mocks: 'clear' }),
  {
    // The library is where the formatters live, so it may use Intl's.
    files: ['src/server/utils/format-*/**'],
    rules: { 'no-restricted-properties': 'off' }
  }
]
