import { capacityCheckSchema } from './index.js'
import {
  malformedNrlReference,
  originalNrlReference
} from '../../../test-utils/fixtures/references.js'
import { validEdp } from '../../../test-utils/fixtures/boundary-check.js'

const { edpId } = validEdp

describe('capacityCheckSchema', () => {
  it.each([
    ['housing units and an EDP', { housingUnits: 1200, edpId: 2 }],
    [
      'housing units, an original NRL reference and an EDP',
      { housingUnits: 1200, originalNrlReference, edpId: 2 }
    ]
  ])('should accept %s', (_, payload) => {
    expect(capacityCheckSchema.validate(payload)).toEqual({ value: payload })
  })

  it.each([
    ['housing units are missing', { edpId }],
    ['housing units are not whole', { housingUnits: 1.5, edpId }],
    [
      'the original reference is malformed',
      { housingUnits: 1, edpId, originalNrlReference: malformedNrlReference }
    ],
    ['the EDP is missing', { housingUnits: 1 }],
    ['the EDP is 0', { housingUnits: 1, edpId: 0 }],
    ['an unknown field is sent', { housingUnits: 1, edpId, levy: 1 }]
  ])('should reject the payload when %s', (_, payload) => {
    expect(capacityCheckSchema.validate(payload).error).toBeDefined()
  })
})
