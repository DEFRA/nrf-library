import { addressSchema, maxAddressLineLength } from './index.js'

const address = {
  addressLine1: '1 Test Street',
  addressLine2: '',
  townOrCity: 'Bristol',
  county: '',
  postcode: 'bs1 1aa'
}

describe('addressSchema', () => {
  it('should allow lines of 255 characters', () => {
    expect(maxAddressLineLength).toBe(255)
  })

  it('should accept an address with empty optional lines, normalising the postcode', () => {
    expect(addressSchema.validate(address)).toEqual({
      value: { ...address, postcode: 'BS1 1AA' }
    })
  })

  it('should accept an address without its optional lines', () => {
    const { addressLine2: _line2, county: _county, ...required } = address

    expect(addressSchema.validate(required).error).toBeUndefined()
  })

  it('should strip angle brackets from every line', () => {
    const { value } = addressSchema.validate({
      ...address,
      addressLine1: '<b>1 Test Street</b>',
      county: '<Avon>'
    })

    expect(value).toMatchObject({
      addressLine1: 'b1 Test Street/b',
      county: 'Avon'
    })
  })

  it.each([
    ['the first line is missing', { addressLine1: undefined }, 'any.required'],
    [
      'the first line is only angle brackets',
      { addressLine1: '<>' },
      'string.min'
    ],
    ['the town or city is empty', { townOrCity: '' }, 'string.empty'],
    ['the postcode has no digits', { postcode: 'ABCDE' }, 'postcode.format'],
    ['a line is too long', { addressLine2: 'a'.repeat(256) }, 'string.max'],
    ['it has an unknown field', { country: 'UK' }, 'object.unknown']
  ])('should reject an address when %s', (_name, overrides, type) => {
    const { error } = addressSchema.validate({ ...address, ...overrides })

    expect(error.details[0].type).toBe(type)
  })
})
