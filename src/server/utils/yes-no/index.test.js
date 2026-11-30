import { yesNo } from './index.js'

describe('yesNo', () => {
  it.each([
    [true, 'Yes'],
    [false, 'No'],
    [null, undefined],
    [undefined, undefined]
  ])('should show %s as %s', (answer, text) => {
    expect(yesNo(answer)).toBe(text)
  })
})
