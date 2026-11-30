import { yesNoOptions } from './index.js'

describe('yesNoOptions', () => {
  it('should be the yes and no radios items', () => {
    expect(yesNoOptions).toEqual([
      { value: 'yes', text: 'Yes' },
      { value: 'no', text: 'No' }
    ])
  })
})
