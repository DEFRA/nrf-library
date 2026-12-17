import { capacityCheckSchema } from './index.js'
import {
  malformedNrlReference,
  originalNrlReference
} from '../../../test-utils/fixtures/references.js'

describe('capacityCheckSchema', () => {
  it('should accept housing units with an original NRL reference and EDP', () => {
    const payload = { housingUnits: 1200, originalNrlReference, edpId: 2 }

    expect(capacityCheckSchema.validate(payload)).toEqual({ value: payload })
  })

  it('should default the EDP to the one levies are priced for when none is given', () => {
    expect(capacityCheckSchema.validate({ housingUnits: 10 }).value).toEqual({
      housingUnits: 10,
      edpId: 1
    })
  })

  it.each([
    ['housing units are missing', {}],
    ['housing units are 0', { housingUnits: 0 }],
    ['housing units are not whole', { housingUnits: 1.5 }],
    [
      'the original reference is malformed',
      { housingUnits: 1, originalNrlReference: malformedNrlReference }
    ],
    ['the EDP is 0', { housingUnits: 1, edpId: 0 }],
    ['an unknown field is sent', { housingUnits: 1, levy: 1 }]
  ])('should reject the payload when %s', (_, payload) => {
    expect(capacityCheckSchema.validate(payload).error).toBeDefined()
  })
})
