import { noModuleScopeConfig } from './no-module-scope-config.js'
import { ruleTester } from '../src/test-utils/rule-tester.js'

const moduleScopeError = { messageId: 'moduleScope' }

ruleTester.run('no-module-scope-config', noModuleScopeConfig, {
  valid: [
    "const read = () => config.get('a')",
    "export const read = () => ({ region: config.get('aws.region') })",
    "function read() { return config.get('a') }",
    "export const handler = { handler: function () { return config.get('a') } }",
    "const read = (a = config.get('a')) => a",
    "class Client { region = config.get('aws.region') }",
    "class Client { read() { return config.get('a') } }",
    "const a = settings.get('a')"
  ],
  invalid: [
    {
      code: "const a = config.get('a')",
      errors: [moduleScopeError]
    },
    {
      code: "export const a = config.get('a')",
      errors: [moduleScopeError]
    },
    {
      code: "export const tracing = createRequestTracing(config.get('tracing.header'))",
      errors: [moduleScopeError]
    },
    {
      code: "const client = new SNSClient({ region: config.get('aws.region') })",
      errors: [moduleScopeError]
    },
    {
      code: "const hosts = config.get('defraId.cspRedirectHosts') ?? []",
      errors: [moduleScopeError]
    },
    {
      code: "if (config.get('isProduction')) { setUp() }",
      errors: [moduleScopeError]
    },
    {
      code: "class Client { static { this.region = config.get('aws.region') } }",
      errors: [moduleScopeError]
    },
    {
      code: "class Client { [config.get('key')] = 1 }",
      errors: [moduleScopeError]
    }
  ]
})
