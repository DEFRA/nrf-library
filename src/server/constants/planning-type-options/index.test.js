import { planningTypeOptions } from './index.js'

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
