import { formatNumber } from './index.js'

describe('#formatNumber', () => {
  it.each([
    ['a whole number under a thousand', 80, '80'],
    ['a whole number of a thousand or more', 1200, '1,200'],
    ['the most housing units a quote can have', 15780, '15,780'],
    ['zero', 0, '0'],
    ['a decimal with every place kept', 9876.25, '9,876.25'],
    ['a decimal under a thousand', 10.505, '10.505'],
    ['a large decimal', 1234567.125, '1,234,567.125'],
    ['a numeric string', '1200', '1,200'],
    ['a decimal numeric string', '9876.25', '9,876.25']
  ])('should show %s as %s', (_case, value, expected) => {
    expect(formatNumber(value)).toBe(expected)
  })

  describe('With a missing value', () => {
    it.each([null, undefined, ''])(
      'should give undefined for %j, so a row or cell is left out',
      (value) => {
        expect(formatNumber(value)).toBeUndefined()
      }
    )
  })

  describe('With a value that is present but not a number', () => {
    it('should give NaN, as it is a bug in the caller', () => {
      expect(formatNumber('not a number')).toBe('NaN')
    })
  })
})
