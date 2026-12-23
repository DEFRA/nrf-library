# Installation

Install in a consuming project straight from GitHub — no npm registry needed:

```bash
npm install github:DEFRA/nrf-library#v0.2.0       # pinned to a release tag
npm install github:DEFRA/nrf-library#main         # track a branch
```

## Consuming from the library

### Javascript modules

```js
import something from '@defra/nrf-library'
```

### Lint and format settings

Each service's tooling config takes the team's settings from the library:

```js
// eslint.config.js, after neostandard's config
import { nrfLintConfig } from '@defra/nrf-library/eslint'
export default [...neostandard({ ... }), ...nrfLintConfig({ mocks: 'reset' })]

// .prettierrc.js
export { default } from '@defra/nrf-library/prettier'

// stylelint.config.js (needs stylelint-config-gds as a dev dependency)
export { default } from '@defra/nrf-library/stylelint'
```

`mocks` says what the repo's `vitest.config.js` does between tests (`'reset'` for `mockReset`, `'clear'` for `clearMocks`). Pass `routePaths: true` in a repo with `routePath` modules its tests mustn't import.

## Local development with `npm link`

To work against an in-progress local clone of `nrf-library` without publishing or pushing to GitHub, use `npm link`:

```bash
# 1. Register this clone as a global link
cd /path/to/nrf-library
npm link

# 2. Point the consuming project at the link
cd /path/to/consuming-project
npm link @defra/nrf-library
```

`node_modules/@defra/nrf-library` in the consuming project will become a symlink to your local clone, so edits take effect immediately.

To revert to the published GitHub version:

```bash
npm unlink @defra/nrf-library && npm install
```
