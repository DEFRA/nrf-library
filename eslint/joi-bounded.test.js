import { RuleTester } from 'eslint'
import { joiBounded } from './joi-bounded.js'

const unboundedStringError = { messageId: 'unboundedString' }
const bareObjectError = { messageId: 'bareObject' }

const ruleTester = new RuleTester({
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module' }
})

ruleTester.run('joi-bounded', joiBounded, {
  valid: [
    'joi.string().trim().max(100)',
    'Joi.string().email()',
    "joi.string().valid('yes', 'no').required()",
    'joi.string().pattern(/^NRL-\\d{6}$/)',
    'joi.string().isoDate()',
    'joi.object({})',
    'joi.object({ name: joi.string().max(10) })',
    'joi.object().keys({ name: joi.string().max(10) })',
    'joi.number().integer()',
    'joi.string().length(8)',
    'joi.string().uuid()',
    'joi.string().hex()',
    'joi.object().pattern(joi.string().max(5), joi.number())',
    'other.string()'
  ],
  invalid: [
    {
      code: 'joi.string()',
      errors: [unboundedStringError]
    },
    {
      code: 'Joi.string().trim().required()',
      errors: [unboundedStringError]
    },
    {
      code: 'joi.object()',
      errors: [bareObjectError]
    },
    {
      code: 'joi.object().unknown(true)',
      errors: [bareObjectError]
    },
    {
      code: 'joi.object().keys()',
      errors: [bareObjectError]
    },
    {
      code: 'joi.array().items(joi.string())',
      errors: [unboundedStringError]
    }
  ]
})
