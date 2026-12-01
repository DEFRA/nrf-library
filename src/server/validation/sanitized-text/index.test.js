import { sanitizedText } from './index.js'

describe('sanitizedText', () => {
  it('should trim and strip angle brackets', () => {
    expect(sanitizedText(50).validate('  <b>Sam</b> ').value).toBe('bSam/b')
  })

  it('should apply the length limit to the text once sanitised', () => {
    expect(sanitizedText(3).validate('<<<abc>>>')).toEqual({ value: 'abc' })
    expect(sanitizedText(3).validate('<abcd>').error.details[0].type).toBe(
      'string.max'
    )
  })

  it('should sanitise text that is only angle brackets to an empty string', () => {
    expect(sanitizedText(10).validate('<>')).toEqual({ value: '' })
  })

  it('should reject that empty string once .min(1) is chained', () => {
    expect(sanitizedText(10).min(1).validate('<>').error.details[0].type).toBe(
      'string.min'
    )
  })

  it.each(['', '   '])('should reject %j unless allowed', (value) => {
    expect(sanitizedText(10).validate(value).error).toBeDefined()
    expect(sanitizedText(10).allow('').validate(value).error).toBeUndefined()
  })
})
