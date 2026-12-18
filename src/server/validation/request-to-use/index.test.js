import {
  amendmentSchema,
  commitmentCertificateSchema,
  developerFullNameSchema,
  maxFullNameLength,
  requestToUseOrganisationSchema,
  requestToUseQuoteAnswersSchema,
  requestToUseUserSchema
} from './index.js'
import {
  malformedNrlReference,
  originalNrlReference
} from '../../../test-utils/fixtures/references.js'
import {
  validBoundaryCheck,
  validEdp
} from '../../../test-utils/fixtures/boundary-check.js'

const user = {
  defraId: '27d48d6c-6e94-f011-b4cc-000d3ac28f39',
  email: 'signed.in@housebuilder.com',
  firstName: 'Sam',
  lastName: 'Developer'
}

const organisation = {
  defraId: '81d48d6c-6e94-f011-b4cc-000d3ac28f39',
  name: 'Housebuilder Ltd',
  relationshipType: 'employee'
}

const quote = { planningType: 'full-planning-permission' }

const payload = {
  createCommitmentCertificate: true,
  levy: {
    calculationDate: '2026-11-17T12:00:00.000Z',
    provisionalAmount: 30000,
    inflationAdjustedAmount: 30000,
    originalBaseAmount: 30000,
    baseChargePerUnit: 3000,
    originalBaseChargePerUnit: 3000,
    calculatorVersion: 1,
    units: 10,
    edpId: validEdp.edpId,
    edpName: validEdp.label
  },
  user,
  developerFullName: 'Sam Developer',
  address: {
    addressLine1: '1 Test Street',
    addressLine2: '',
    townOrCity: 'Bristol',
    county: '',
    postcode: 'BS1 1AA'
  },
  amendment: { isAmendment: false },
  quote
}

describe('developerFullNameSchema', () => {
  it('should allow names of 255 characters', () => {
    expect(maxFullNameLength).toBe(255)
    expect(
      developerFullNameSchema.validate('a'.repeat(255)).error
    ).toBeUndefined()
  })

  it.each([
    ['empty', ''],
    ['only angle brackets', '<>'],
    ['longer than 255 characters', 'a'.repeat(256)],
    ['missing', undefined]
  ])('should reject a name that is %s', (_name, name) => {
    expect(developerFullNameSchema.validate(name).error).toBeDefined()
  })

  it('should strip angle brackets', () => {
    expect(developerFullNameSchema.validate('<b>Sam</b>').value).toBe('bSam/b')
  })
})

describe('requestToUseUserSchema', () => {
  it('should accept a user with no names, or empty ones', () => {
    const { error } = requestToUseUserSchema.validate({
      defraId: user.defraId,
      email: user.email,
      firstName: ''
    })

    expect(error).toBeUndefined()
  })

  it('should strip angle brackets from names', () => {
    const { value } = requestToUseUserSchema.validate({
      ...user,
      firstName: '<b>Sam</b>'
    })

    expect(value.firstName).toBe('bSam/b')
  })

  it.each([
    ['the email is invalid', { email: 'nope' }],
    ['the email is missing', { email: undefined }],
    ['the Defra ID is missing', { defraId: undefined }],
    ['the Defra ID has markup', { defraId: '<script>' }],
    ['the first name is too long', { firstName: 'a'.repeat(256) }]
  ])('should reject a user when %s', (_name, overrides) => {
    expect(
      requestToUseUserSchema.validate({ ...user, ...overrides }).error
    ).toBeDefined()
  })
})

describe('requestToUseOrganisationSchema', () => {
  it.each(['employee', 'agent'])(
    'should accept the relationship type %s',
    (relationshipType) => {
      const { error } = requestToUseOrganisationSchema.validate({
        ...organisation,
        relationshipType
      })

      expect(error).toBeUndefined()
    }
  )

  it.each([
    ['a capitalised relationship type', { relationshipType: 'Employee' }],
    ['an individual', { relationshipType: 'individual' }],
    ['no Defra ID', { defraId: undefined }],
    ['an empty Defra ID', { defraId: '' }],
    ['a name that is only angle brackets', { name: '<>' }]
  ])('should reject %s', (_name, overrides) => {
    expect(
      requestToUseOrganisationSchema.validate({ ...organisation, ...overrides })
        .error
    ).toBeDefined()
  })
})

describe('amendmentSchema', () => {
  it.each([
    ['not an amendment', { isAmendment: false }],
    [
      'an amendment to a permission that did not use the levy',
      { isAmendment: true, isOriginalNrl: false }
    ],
    [
      'an amendment to a permission that used the levy',
      { isAmendment: true, isOriginalNrl: true, originalNrlReference }
    ]
  ])('should accept %s', (_name, amendment) => {
    expect(amendmentSchema.validate(amendment).error).toBeUndefined()
  })

  it.each([
    ['no amendment answer', {}, 'isAmendment', 'any.required'],
    [
      'an amendment with no original permission answer',
      { isAmendment: true },
      'isOriginalNrl',
      'any.required'
    ],
    [
      'an original permission answer on a non-amendment',
      { isAmendment: false, isOriginalNrl: false },
      'isOriginalNrl',
      'any.unknown'
    ],
    [
      'an original reference when the permission did not use the levy',
      { isAmendment: true, isOriginalNrl: false, originalNrlReference },
      'originalNrlReference',
      'any.unknown'
    ],
    [
      'no original reference when the permission used the levy',
      { isAmendment: true, isOriginalNrl: true },
      'originalNrlReference',
      'any.required'
    ],
    [
      'a malformed original reference',
      {
        isAmendment: true,
        isOriginalNrl: true,
        originalNrlReference: malformedNrlReference
      },
      'originalNrlReference',
      'string.pattern.base'
    ]
  ])('should reject %s', (_name, amendment, field, type) => {
    const { error } = amendmentSchema.validate(amendment)

    expect(error.details).toEqual([
      expect.objectContaining({ path: [field], type })
    ])
  })
})

describe('requestToUseQuoteAnswersSchema', () => {
  it('should accept a planning type', () => {
    expect(requestToUseQuoteAnswersSchema.validate(quote).error).toBeUndefined()
  })

  it.each([
    ['the planning type is unknown', { planningType: 'permitted-development' }],
    ['the planning type is missing', { planningType: undefined }],
    ['housing units are sent', { housingUnits: 10 }]
  ])('should reject the quote answers when %s', (_name, overrides) => {
    expect(
      requestToUseQuoteAnswersSchema.validate({ ...quote, ...overrides }).error
    ).toBeDefined()
  })
})

describe('commitmentCertificateSchema', () => {
  it.each([
    ['an individual, with no organisation', {}],
    ['a user signed in under an organisation', { organisation }]
  ])('should accept the request to use answers of %s', (_name, extra) => {
    const { error } = commitmentCertificateSchema.validate({
      ...payload,
      ...extra
    })

    expect(error).toBeUndefined()
  })

  it.each([
    'createCommitmentCertificate',
    'levy',
    'user',
    'developerFullName',
    'address',
    'amendment',
    'quote'
  ])('should reject the request when the %s is missing', (field) => {
    const { error } = commitmentCertificateSchema.validate({
      ...payload,
      [field]: undefined
    })

    expect(error).toBeDefined()
  })

  it('should reject a request that does not create the certificate', () => {
    const { error } = commitmentCertificateSchema.validate({
      ...payload,
      createCommitmentCertificate: false
    })

    expect(error).toBeDefined()
  })

  it.each([
    ['the housing units changed', {}],
    [
      'a boundary was drawn',
      {
        boundary: {
          boundaryEntryType: 'draw',
          boundaryGeojson: validBoundaryCheck
        }
      }
    ],
    [
      'a boundary was uploaded',
      {
        boundary: {
          boundaryEntryType: 'upload',
          boundaryGeojson: validBoundaryCheck,
          boundaryFilename: 'site.geojson'
        }
      }
    ]
  ])('should accept a re-assessment when %s', (_name, reassessImpact) => {
    const { error } = commitmentCertificateSchema.validate({
      ...payload,
      reassessImpact
    })

    expect(error).toBeUndefined()
  })

  it.each([
    [
      'an uploaded boundary has no file name',
      { boundaryEntryType: 'upload', boundaryGeojson: validBoundaryCheck }
    ],
    [
      'a drawn boundary has a file name',
      {
        boundaryEntryType: 'draw',
        boundaryGeojson: validBoundaryCheck,
        boundaryFilename: 'site.geojson'
      }
    ],
    [
      'the boundary check has no EDP id',
      {
        boundaryEntryType: 'draw',
        boundaryGeojson: {
          ...validBoundaryCheck,
          intersectingEdps: [{ label: validEdp.label }]
        }
      }
    ],
    [
      'the file name does not fit the database column',
      {
        boundaryEntryType: 'upload',
        boundaryGeojson: validBoundaryCheck,
        boundaryFilename: `${'x'.repeat(252)}.kml`
      }
    ]
  ])('should reject a re-assessment when %s', (_name, boundary) => {
    const { error } = commitmentCertificateSchema.validate({
      ...payload,
      reassessImpact: { boundary }
    })

    expect(error).toBeDefined()
  })
})
