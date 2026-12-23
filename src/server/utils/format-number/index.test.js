import { formatNumber } from './index.js'

describe('#formatNumber', () => {
  it.each([
    ['a whole number under a thousand', 80, '80'],
    ['a whole number of a thousand or more', 1200, '1,200'],
    ['a five-digit number', 15780, '15,780'],
    ['zero', 0, '0'],
    ['a decimal with every place kept', 9876.25, '9,876.25'],
    ['a decimal under a thousand', 10.505, '10.505'],
    ['a large decimal', 1234567.125, '1,234,567.125'],
    ['a numeric string', '1200', '1,200'],
    ['a decimal numeric string', '9876.25', '9,876.25']
  ])('should show %s: %j as %s', (_case, value, expected) => {
    expect(formatNumber(value)).toBe(expected)
  })

  describe('With a value of twenty decimal places or fewer, which is never rounded', () => {
    it.each([
      ['a figure added up in JavaScript', 0.1 + 0.2, '0.30000000000000004'],
      [
        'a numeric string with twenty decimal places',
        '0.12345678901234567891',
        '0.12345678901234567891'
      ]
    ])('should show %s as %s', (_case, value, expected) => {
      expect(formatNumber(value)).toBe(expected)
    })
  })

  describe('With a missing value', () => {
    it.each([null, undefined, ''])(
      'should give undefined for %j, so a row or cell is left out',
      (value) => {
        expect(formatNumber(value)).toBeUndefined()
      }
    )
  })

  describe('With text that is not numeric', () => {
    it('should give NaN, as it is a bug in the caller', () => {
      expect(formatNumber('not a number')).toBe('NaN')
    })
  })
})
