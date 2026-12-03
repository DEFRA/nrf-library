import {
  organisationRelationshipTypes,
  requestToUseUserTypes
} from './index.js'

describe('request to use user types', () => {
  it('should hold the lowercase organisation relationship types', () => {
    expect(organisationRelationshipTypes).toEqual(['employee', 'agent'])
  })

  it('should add the individual to the organisation relationship types', () => {
    expect(requestToUseUserTypes).toEqual(['individual', 'employee', 'agent'])
  })
})
