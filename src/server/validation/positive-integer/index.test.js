import { maxInteger, positiveIntegerSchema } from './index.js'

describe('positiveIntegerSchema', () => {
  it.each([1, maxInteger])('should accept %s', (value) => {
    expect(positiveIntegerSchema.validate(value)).toEqual({ value })
  })

  it.each([
    ['0', 0],
    ['a negative number', -1],
    ['a fraction', 1.5],
    ['a number too large for the database column', maxInteger + 1],
    ['text', 'one']
  ])('should reject %s', (_, value) => {
    expect(positiveIntegerSchema.validate(value).error).toBeDefined()
  })
})
