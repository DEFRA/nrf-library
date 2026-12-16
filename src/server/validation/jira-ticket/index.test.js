import {
  jiraTicketPattern,
  jiraTicketSchema,
  maxJiraTicketLength
} from './index.js'

describe('jiraTicketPattern', () => {
  it.each(['NRF2-1234', 'NRF2-1', 'NRF2-1234567890'])(
    'matches %s',
    (jiraTicket) => {
      expect(jiraTicketPattern.test(jiraTicket)).toBe(true)
    }
  )

  it.each([
    'nrf2-1234',
    'NRF-1234',
    'NRF2-',
    'NRF2-12a',
    'NRF2 1234',
    'NRF2-12345678901',
    'https://eaflood.atlassian.net/browse/NRF2-1234'
  ])('does not match %s', (jiraTicket) => {
    expect(jiraTicketPattern.test(jiraTicket)).toBe(false)
  })
})

describe('jiraTicketSchema', () => {
  it('should allow 15 characters', () => {
    expect(maxJiraTicketLength).toBe(15)
  })

  it('should trim a reference and accept it', () => {
    expect(jiraTicketSchema.validate('  NRF2-1234 ')).toEqual({
      value: 'NRF2-1234'
    })
  })

  it('should accept a reference of the maximum length', () => {
    expect(jiraTicketSchema.validate('NRF2-1234567890').error).toBeUndefined()
  })

  it.each([
    ['is missing', undefined, 'any.required'],
    ['is empty', '', 'string.empty'],
    ['is only a number', '1234', 'string.pattern.base'],
    ['is lower case', 'nrf2-1234', 'string.pattern.base'],
    ["is another project's key", 'NRF-1234', 'string.pattern.base'],
    ['has eleven digits', 'NRF2-12345678901', 'string.max']
  ])('should reject a reference that %s', (_name, value, type) => {
    expect(jiraTicketSchema.validate(value).error.details[0].type).toBe(type)
  })
})
