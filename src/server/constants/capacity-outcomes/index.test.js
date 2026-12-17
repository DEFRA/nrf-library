import { CAPACITY_OUTCOMES } from './index.js'

describe('CAPACITY_OUTCOMES', () => {
  it('should match the capacity check contract', () => {
    expect(CAPACITY_OUTCOMES).toEqual({
      enoughCapacity: 'enough_capacity',
      notEnoughCapacity: 'not_enough_capacity',
      originalCoversUnits: 'original_covers_units'
    })
  })
})
