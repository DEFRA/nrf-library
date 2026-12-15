import { INTERNAL_STAFF_ACCESS_TYPES } from './index.js'

describe('INTERNAL_STAFF_ACCESS_TYPES', () => {
  it('should match the internal staff access contract', () => {
    expect(INTERNAL_STAFF_ACCESS_TYPES).toEqual({
      commitmentCertificate: 'commitment_certificate'
    })
  })
})
