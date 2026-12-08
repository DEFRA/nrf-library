import { formatDate } from './index.js'

const isoDate = '2023-02-01'
const isoDateTime = '2023-02-01T11:40:02.242'
const formattedDate = 'Wed 1st February 2023'

describe('#formatDate', () => {
  it('should format an ISO date string as expected', () => {
    expect(formatDate(isoDateTime)).toBe(formattedDate)
  })

  it('should format a Date object as expected', () => {
    expect(formatDate(new Date(isoDateTime))).toBe(formattedDate)
  })

  it('should format a date-only string as that day', () => {
    expect(formatDate(isoDate)).toBe(formattedDate)
  })

  it.each([
    ['2023-02-02', '2nd'],
    ['2023-02-03', '3rd'],
    ['2023-02-04', '4th'],
    ['2023-02-11', '11th'],
    ['2023-02-12', '12th'],
    ['2023-02-13', '13th'],
    ['2023-02-21', '21st'],
    ['2023-02-22', '22nd'],
    ['2023-02-23', '23rd'],
    ['2023-01-31', '31st']
  ])('should give %s the ordinal %s', (date, ordinal) => {
    expect(formatDate(date)).toContain(` ${ordinal} `)
  })

  it('should spell out the month and abbreviate the weekday', () => {
    expect(formatDate('2023-09-21')).toBe('Thu 21st September 2023')
  })

  it('should keep the day of a leap day', () => {
    expect(formatDate('2024-02-29')).toBe('Thu 29th February 2024')
  })

  describe.each(['UTC', 'Europe/London', 'America/Los_Angeles'])(
    'In the %s time zone',
    (timeZone) => {
      beforeAll(() => {
        vi.stubEnv('TZ', timeZone)
      })

      afterAll(() => {
        vi.unstubAllEnvs()
      })

      it('should format a UTC timestamp as that day', () => {
        expect(formatDate('2023-02-01T11:40:02.242Z')).toBe(formattedDate)
      })

      it('should format a date-only string as that day', () => {
        expect(formatDate(isoDate)).toBe(formattedDate)
      })

      it('should format a Date at local noon as that day', () => {
        expect(formatDate(new Date(2023, 1, 1, 12))).toBe(formattedDate)
      })
    }
  )

  describe('With a value that is not a date', () => {
    it.each(['not a date', '', '2023-02-31', '2023-13-45', '2023-00-10'])(
      'should throw a RangeError for %j',
      (value) => {
        expect(() => formatDate(value)).toThrow(RangeError)
      }
    )

    it('should throw a RangeError for an invalid Date', () => {
      expect(() => formatDate(new Date('nope'))).toThrow(RangeError)
    })

    it.each([null, undefined, 5, {}])(
      'should throw a TypeError for %j',
      (value) => {
        expect(() => formatDate(value)).toThrow(TypeError)
      }
    )
  })
})
