import { maxPostcodeLength, postcodeSchema } from './index.js'

describe('postcodeSchema', () => {
  it('should allow 8 characters', () => {
    expect(maxPostcodeLength).toBe(8)
  })

  it.each([
    ['sw1a 1aa', 'SW1A 1AA'],
    ['  SW1A1AA ', 'SW1A1AA'],
    ['S.W.1-A  1AA', 'SW1A 1AA'],
    ['S W1A 1AA', 'SW1A 1AA']
  ])('should normalise %j to %j', (typed, normalised) => {
    expect(postcodeSchema.validate(typed)).toEqual({ value: normalised })
  })

  it.each([
    ['has no digits', 'ABCDE', 'postcode.format', 'Enter a full UK postcode'],
    ['has no letters', '12345', 'postcode.format', 'Enter a full UK postcode'],
    [
      'is too long once normalised',
      'SW1A 1AAA1',
      'postcode.tooLong',
      'Postcode must be 8 characters or fewer'
    ],
    [
      'is far too long to be one, before it is read',
      `SW1A 1AA${' '.repeat(50)}X`,
      'string.max',
      'Postcode must be 8 characters or fewer'
    ],
    ['is empty', '', 'string.empty', '"value" is not allowed to be empty']
  ])('should reject a postcode that %s', (_name, value, type, message) => {
    const { details } = postcodeSchema.validate(value).error
    expect(details[0]).toMatchObject({ type, message })
  })
})
