// How a user can be related to the developer's organisation they complete
// request to use for: as its employee, or as an agent acting for it. These are
// the values nrf-backend saves as the user's relationship to the organisation.
export const organisationRelationshipTypes = ['employee', 'agent']

// Who completes request to use, resolved from the Defra ID relationship they
// sign in with: an individual, who has no organisation, or one of the
// organisation relationships.
export const requestToUseUserTypes = [
  'individual',
  ...organisationRelationshipTypes
]
