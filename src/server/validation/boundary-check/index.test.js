import joi from 'joi'

import { boundaryCheckResponseSchema, boundaryGeojsonSchema } from './index.js'
import {
  validBoundaryCheck,
  validEdp
} from '../../../test-utils/fixtures/boundary-check.js'

const tooLongName = 'a'.repeat(256)

describe('boundaryCheckResponseSchema', () => {
  it('accepts a valid response', () => {
    const { error } = boundaryCheckResponseSchema.validate(validBoundaryCheck)
    expect(error).toBeUndefined()
  })

  it('accepts additional top-level keys', () => {
    const { error } = boundaryCheckResponseSchema.validate({
      ...validBoundaryCheck,
      newField: 'added by a later API version'
    })
    expect(error).toBeUndefined()
  })

  it('accepts any boundaryMetadata value', () => {
    const { error } = boundaryCheckResponseSchema.validate({
      ...validBoundaryCheck,
      boundaryMetadata: null
    })
    expect(error).toBeUndefined()
  })

  it('does not check intersectingEdps item shapes', () => {
    const { error } = boundaryCheckResponseSchema.validate({
      ...validBoundaryCheck,
      intersectingEdps: ['not-an-object']
    })
    expect(error).toBeUndefined()
  })

  it('rejects a missing geometry object', () => {
    const { boundaryGeometryWgs84: _, ...rest } = validBoundaryCheck
    const { error } = boundaryCheckResponseSchema.validate(rest)
    expect(error).toBeDefined()
  })

  it('rejects a non-array intersectingEdps', () => {
    const { error } = boundaryCheckResponseSchema.validate({
      ...validBoundaryCheck,
      intersectingEdps: validEdp
    })
    expect(error).toBeDefined()
  })
})

describe('boundaryGeojsonSchema', () => {
  it('accepts a valid boundary check object', () => {
    const { error } = boundaryGeojsonSchema.validate(validBoundaryCheck)
    expect(error).toBeUndefined()
  })

  it('accepts an EDP item without overlap figures', () => {
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      intersectingEdps: [{ label: validEdp.label, edpId: validEdp.edpId }]
    })
    expect(error).toBeUndefined()
  })

  it('accepts unknown keys on an EDP item', () => {
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      intersectingEdps: [{ ...validEdp, catchments: [{ label: 'Broads' }] }]
    })
    expect(error).toBeUndefined()
  })

  it('accepts an empty intersectingEdps array', () => {
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      intersectingEdps: []
    })
    expect(error).toBeUndefined()
  })

  it.each(['label', 'edpId'])('rejects an EDP item missing %s', (field) => {
    const { [field]: _, ...rest } = validEdp
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      intersectingEdps: [rest]
    })
    expect(error).toBeDefined()
  })

  it('rejects an EDP id that is not a positive whole number', () => {
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      intersectingEdps: [{ ...validEdp, edpId: 0 }]
    })
    expect(error).toBeDefined()
  })

  it.each([
    ['a geometry with no type', { coordinates: [] }],
    ['a geometry whose type is not GeoJSON', { type: 'Circle' }]
  ])('rejects %s', (_name, geometry) => {
    const { error } = boundaryCheckResponseSchema.validate({
      ...validBoundaryCheck,
      boundaryGeometryWgs84: geometry
    })
    expect(error).toBeDefined()
  })

  it('accepts the FeatureCollection the invalid-geometry reply previews', () => {
    const { error } = boundaryCheckResponseSchema.validate({
      ...validBoundaryCheck,
      boundaryGeometryWgs84: { type: 'FeatureCollection', features: [] }
    })
    expect(error).toBeUndefined()
  })

  it.each([
    [
      'an EDP label',
      { intersectingEdps: [{ ...validEdp, label: tooLongName }] }
    ],
    ['an excluded area name', { intersectingExcludedAreas: [tooLongName] }]
  ])('rejects %s longer than 255 characters', (_name, change) => {
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      ...change
    })
    expect(error).toBeDefined()
  })

  it('accepts the metadata the impact assessor sends, and keys it may add later', () => {
    const { boundaryMetadata } = validBoundaryCheck
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      boundaryMetadata: {
        ...boundaryMetadata,
        area: { ...boundaryMetadata.area, squareMetres: 15000 },
        crs: 'EPSG:4326'
      }
    })

    expect(error).toBeUndefined()
  })

  it.each([
    ['an area that is not a number', { area: { hectares: 'big' } }],
    ['a perimeter that is not a number', { perimeter: { miles: 'far' } }],
    ['a centre that is not a point', { centre: [-1.29] }],
    ['a corner that is not a point', { bounds: { topLeft: [1, 2, 3] } }]
  ])('rejects metadata with %s', (_name, change) => {
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      boundaryMetadata: { ...validBoundaryCheck.boundaryMetadata, ...change }
    })

    expect(error).toBeDefined()
  })

  it('rejects a non-string excluded area', () => {
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      intersectingExcludedAreas: [42]
    })
    expect(error).toBeDefined()
  })

  it('rejects a non-object boundaryMetadata', () => {
    const { error } = boundaryGeojsonSchema.validate({
      ...validBoundaryCheck,
      boundaryMetadata: 'nope'
    })
    expect(error).toBeDefined()
  })

  it('is required when composed as a payload field', () => {
    const payloadSchema = joi.object({ boundaryGeojson: boundaryGeojsonSchema })
    const { error } = payloadSchema.validate({})
    expect(error).toBeDefined()
  })
})
