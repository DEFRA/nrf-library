import { formatDate, formatDateTime } from './index.js'

const isoDate = '2023-02-01'
const isoDateTime = '2023-02-01T11:40:02.242'
const formattedDate = '1 February 2023'
const utc = 'UTC'
const london = 'Europe/London'
const losAngeles = 'America/Los_Angeles'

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
    ['2026-09-01', '1 September 2026'],
    ['2027-03-01', '1 March 2027'],
    ['2023-02-02', '2 February 2023'],
    ['2023-02-11', '11 February 2023'],
    ['2023-01-31', '31 January 2023'],
    ['2026-12-25T23:59:00', '25 December 2026']
  ])(
    'should write %s as %s, with no weekday, ordinal or leading zero',
    (value, expected) => {
      expect(formatDate(value)).toBe(expected)
    }
  )

  it.each([
    [0, 'January'],
    [1, 'February'],
    [2, 'March'],
    [3, 'April'],
    [4, 'May'],
    [5, 'June'],
    [6, 'July'],
    [7, 'August'],
    [8, 'September'],
    [9, 'October'],
    [10, 'November'],
    [11, 'December']
  ])('should write month %i as %s', (month, name) => {
    expect(formatDate(new Date(2026, month, 15))).toBe(`15 ${name} 2026`)
  })

  it('should keep the day of a leap day', () => {
    expect(formatDate('2024-02-29')).toBe('29 February 2024')
  })

  describe.each([utc, london, losAngeles])(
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

  describe('With a missing value', () => {
    it.each([null, undefined, ''])(
      'should give the en dash placeholder for %j',
      (value) => {
        expect(formatDate(value)).toBe('–')
      }
    )

    it.each(['Not set', '', 'n/a'])(
      'should give a noValuePlaceholder of %j',
      (noValuePlaceholder) => {
        expect(formatDate(undefined, { noValuePlaceholder })).toBe(
          noValuePlaceholder
        )
      }
    )

    it('should ignore noValuePlaceholder for a valid date', () => {
      expect(formatDate(isoDate, { noValuePlaceholder: 'none' })).toBe(
        formattedDate
      )
    })
  })

  describe('With a value that is present but not a date', () => {
    it.each(['not a date', '2023-02-31', '2023-13-45', '2023-00-10'])(
      'should throw a RangeError for %j, not give the placeholder',
      (value) => {
        expect(() => formatDate(value)).toThrow(RangeError)
      }
    )

    it('should throw a RangeError for an invalid Date', () => {
      expect(() => formatDate(new Date('nope'))).toThrow(RangeError)
    })

    it.each([5, Date.now(), {}])(
      'should throw a TypeError for %j, so a number is not read as a timestamp',
      (value) => {
        expect(() => formatDate(value)).toThrow(TypeError)
      }
    )
  })
})

describe('#formatDateTime', () => {
  const localDateTime = '2026-01-08T08:35:00'
  const formattedDateTime = '8 January 2026 at 08:35'
  const formattedMidnight = '8 January 2026 at 00:00'
  const julyTimestamp = '2026-07-15T08:30:00.000Z'
  const januaryTimestamp = '2026-01-15T08:30:00.000Z'
  const shortMonth = { shortMonth: true }

  it('should format an ISO date and time string as expected', () => {
    expect(formatDateTime(localDateTime)).toBe(formattedDateTime)
  })

  it('should format a Date object as expected', () => {
    expect(formatDateTime(new Date(2026, 0, 8, 8, 35))).toBe(formattedDateTime)
  })

  it('should format an afternoon time on the 24 hour clock', () => {
    expect(formatDateTime(new Date(2026, 0, 8, 15, 5))).toBe(
      '8 January 2026 at 15:05'
    )
  })

  it('should pad the hour and minutes', () => {
    expect(formatDateTime(new Date(2026, 0, 8, 0, 0))).toBe(formattedMidnight)
  })

  it.each([
    [0, 'January'],
    [1, 'February'],
    [2, 'March'],
    [3, 'April'],
    [4, 'May'],
    [5, 'June'],
    [6, 'July'],
    [7, 'August'],
    [8, 'September'],
    [9, 'October'],
    [10, 'November'],
    [11, 'December']
  ])('should write month %i as %s', (month, name) => {
    expect(formatDateTime(new Date(2026, month, 15, 12, 0))).toBe(
      `15 ${name} 2026 at 12:00`
    )
  })

  it('should format a date-only string as local midnight', () => {
    expect(formatDateTime('2026-01-08')).toBe(formattedMidnight)
  })

  describe('With shortMonth', () => {
    it('should abbreviate the month', () => {
      expect(formatDateTime(localDateTime, shortMonth)).toBe(
        '8 Jan 2026 at 08:35'
      )
    })

    it.each([
      [0, 'Jan'],
      [1, 'Feb'],
      [2, 'Mar'],
      [3, 'Apr'],
      [4, 'May'],
      [5, 'Jun'],
      [6, 'Jul'],
      [7, 'Aug'],
      [8, 'Sep'],
      [9, 'Oct'],
      [10, 'Nov'],
      [11, 'Dec']
    ])('should abbreviate month %i to %s', (month, abbreviation) => {
      expect(formatDateTime(new Date(2026, month, 15, 12, 0), shortMonth)).toBe(
        `15 ${abbreviation} 2026 at 12:00`
      )
    })

    it('should give the full month when shortMonth is false', () => {
      expect(formatDateTime(localDateTime, { shortMonth: false })).toBe(
        formattedDateTime
      )
    })
  })

  describe.each([
    [utc, julyTimestamp, '15 July 2026 at 08:30'],
    [london, julyTimestamp, '15 July 2026 at 09:30'],
    [london, januaryTimestamp, '15 January 2026 at 08:30'],
    [losAngeles, julyTimestamp, '15 July 2026 at 01:30']
  ])('In the %s time zone', (timeZone, timestamp, expected) => {
    beforeAll(() => {
      vi.stubEnv('TZ', timeZone)
    })

    afterAll(() => {
      vi.unstubAllEnvs()
    })

    it(`should show ${timestamp} as local time`, () => {
      expect(formatDateTime(timestamp)).toBe(expected)
    })
  })

  describe('With a missing value', () => {
    it.each([null, undefined, ''])(
      'should give the en dash placeholder for %j',
      (value) => {
        expect(formatDateTime(value)).toBe('–')
      }
    )

    it('should give the placeholder in every format', () => {
      expect(formatDateTime(null, { noValuePlaceholder: '–' })).toBe('–')
      expect(formatDateTime(null, { shortMonth: true })).toBe('–')
    })

    it.each(['Not created', '', 'n/a'])(
      'should give a noValuePlaceholder of %j',
      (noValuePlaceholder) => {
        expect(formatDateTime(undefined, { noValuePlaceholder })).toBe(
          noValuePlaceholder
        )
      }
    )

    it('should ignore noValuePlaceholder for a valid date', () => {
      expect(
        formatDateTime('2026-01-08T08:35:00', { noValuePlaceholder: 'none' })
      ).toBe('8 January 2026 at 08:35')
    })
  })

  describe('With a value that is present but not a date', () => {
    it.each(['not a date', '2026-02-31'])(
      'should throw a RangeError for %j, not give the placeholder',
      (value) => {
        expect(() => formatDateTime(value)).toThrow(RangeError)
      }
    )

    it('should throw a RangeError for an invalid Date', () => {
      expect(() => formatDateTime(new Date('nope'))).toThrow(RangeError)
    })

    it.each([5, Date.now(), {}])(
      'should throw a TypeError for %j, so a number is not read as a timestamp',
      (value) => {
        expect(() => formatDateTime(value)).toThrow(TypeError)
      }
    )
  })
})
