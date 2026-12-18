import { BOUNDARY_ENTRY_TYPES } from './index.js'

describe('BOUNDARY_ENTRY_TYPES', () => {
  it('should hold the boundary entry types nrf-backend saves', () => {
    expect(BOUNDARY_ENTRY_TYPES).toEqual({ draw: 'draw', upload: 'upload' })
  })
})
