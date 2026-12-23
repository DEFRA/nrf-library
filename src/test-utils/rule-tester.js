import { RuleTester } from 'eslint'

/** Runs a lint rule's cases as ES modules. */
export const ruleTester = new RuleTester({
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module' }
})
