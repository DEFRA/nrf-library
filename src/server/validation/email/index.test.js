import { emailSchema, maxEmailLength } from './index.js'

const domain = `${'b'.repeat(63)}.${'b'.repeat(63)}.${'b'.repeat(63)}.${'b'.repeat(49)}.co`
const emailOfLength = (length) =>
  `${'a'.repeat(length - domain.length - 1)}@${domain}`

describe('emailSchema', () => {
  it('should allow 254 characters', () => {
    expect(maxEmailLength).toBe(254)
  })

  it('should trim an address and accept a reserved TLD', () => {
    expect(emailSchema.validate('  person@nowhere.example ')).toEqual({
      value: 'person@nowhere.example'
    })
  })

  it('should accept an address of the maximum length', () => {
    expect(emailSchema.validate(emailOfLength(254)).error).toBeUndefined()
  })

  it.each([
    ['is over the maximum length', emailOfLength(255), 'string.max'],
    ['contains a space', 'a b@example.com', 'string.pattern.base'],
    ['is malformed', 'not-an-email', 'string.email'],
    ['is empty', '', 'string.empty']
  ])('should reject an address that %s', (_name, value, type) => {
    expect(emailSchema.validate(value).error.details[0].type).toBe(type)
  })
})
