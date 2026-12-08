import { planningTypeLabels, planningTypeOptions } from './index.js'

describe('planningTypeOptions', () => {
  it('should match the planning types nrf-backend stores, with their display text', () => {
    expect(planningTypeOptions).toEqual([
      { value: 'full-planning-permission', text: 'Full planning permission' },
      {
        value: 'hybrid-planning-permission',
        text: 'Hybrid planning permission'
      },
      {
        value: 'outline-planning-permission',
        text: 'Outline planning permission'
      },
      { value: 'other', text: 'Other' }
    ])
  })
})

describe('#planningTypeLabels', () => {
  it('should map every planning type value to its text', () => {
    expect(planningTypeLabels.size).toBe(planningTypeOptions.length)
    for (const { value, text } of planningTypeOptions) {
      expect(planningTypeLabels.get(value)).toBe(text)
    }
  })

  it.each(['constructor', '__proto__', 'unknown'])(
    'should have no label for %s',
    (value) => {
      expect(planningTypeLabels.get(value)).toBeUndefined()
    }
  )
})
