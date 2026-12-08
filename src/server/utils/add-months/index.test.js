import { addMonths } from './index.js'

describe('#addMonths', () => {
  it.each([
    ['2026-09-01', 6, '2027-03-01'],
    ['2026-08-31', 6, '2027-02-28'],
    ['2027-08-31', 6, '2028-02-29'],
    ['2026-01-31', 1, '2026-02-28'],
    ['2026-12-15', 1, '2027-01-15'],
    ['2026-03-31', -1, '2026-02-28'],
    ['2026-05-10', 0, '2026-05-10']
  ])('should add to %s %i months to give %s', (start, months, expected) => {
    const result = addMonths(start, months)

    expect(result.getFullYear()).toBe(Number(expected.slice(0, 4)))
    expect(result.getMonth() + 1).toBe(Number(expected.slice(5, 7)))
    expect(result.getDate()).toBe(Number(expected.slice(8, 10)))
  })

  it('should keep the time of day of a Date', () => {
    const result = addMonths(new Date(2026, 7, 31, 14, 30), 6)

    expect(result.getHours()).toBe(14)
    expect(result.getMinutes()).toBe(30)
  })

  it('should not change the date passed in', () => {
    const start = new Date(2026, 7, 31)

    addMonths(start, 6)

    expect(start.getMonth()).toBe(7)
  })

  it('should throw a RangeError for an invalid date', () => {
    expect(() => addMonths('not-a-date', 1)).toThrow(RangeError)
  })

  it('should throw a RangeError for a fractional number of months', () => {
    expect(() => addMonths('2026-01-01', 1.5)).toThrow(RangeError)
  })
})
