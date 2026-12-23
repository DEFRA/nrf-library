// The team's stylelint settings, for each repo's stylelint.config.js:
// export { default } from '@defra/nrf-library/stylelint'
// The repo needs stylelint-config-gds as a dev dependency.
export default {
  extends: ['stylelint-config-gds/scss'],
  ignoreFiles: ['**/public/**', '**/package/**', '**/vendor/**']
}
