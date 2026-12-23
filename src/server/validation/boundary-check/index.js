// Joi schemas for the impact assessor's boundary-check response object,
// which nrf-backend receives from the impact assessor and re-serves
// verbatim to nrf-frontend. The two exported schemas intentionally differ
// in strictness: the backend only needs a loose wire-format check of its
// upstream, while the frontend validates the detailed shape before saving
// it to the user's session.
import joi from 'joi'
import { maxEdpNameLength } from '../levy-calculation/index.js'
import { positiveIntegerSchema } from '../positive-integer/index.js'

// GeoJSON as the impact assessor sends it: a geometry, or on its
// invalid-geometry reply a FeatureCollection previewing what was rejected.
export const GEOJSON_TYPES = [
  'Point',
  'MultiPoint',
  'LineString',
  'MultiLineString',
  'Polygon',
  'MultiPolygon',
  'GeometryCollection',
  'Feature',
  'FeatureCollection'
]

// Excluded area names, kept well above the longest held; the impact assessor
// stores them in an unbounded text column.
const maxExcludedAreaNameLength = 255

/**
 * A GeoJSON object with one of GEOJSON_TYPES as its `type`; its other keys
 * aren't checked.
 * @type {import('joi').ObjectSchema}
 */
export const requiredGeometryObject = joi
  .object({
    type: joi
      .string()
      .valid(...GEOJSON_TYPES)
      .required()
  })
  .unknown(true)
  .required()

const measuredIn = (units) =>
  joi
    .object(Object.fromEntries(units.map((unit) => [unit, joi.number()])))
    .unknown(true)

// A [longitude, latitude] pair.
const point = joi.array().items(joi.number()).length(2)

// What the frontend reads to label and frame the boundary. Each part is
// optional, and other keys are allowed at every level, so an additive change
// to the impact assessor's reply doesn't 400 users mid-journey.
const boundaryMetadataSchema = joi
  .object({
    area: measuredIn(['hectares', 'acres']),
    perimeter: measuredIn(['kilometres', 'miles']),
    centre: point,
    bounds: joi
      .object(
        Object.fromEntries(
          ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'].map((corner) => [
            corner,
            point
          ])
        )
      )
      .unknown(true)
  })
  .unknown(true)

const intersectingEdpItem = joi
  .object({
    label: joi.string().max(maxEdpNameLength).required(),
    edpId: positiveIntegerSchema.required(),
    overlap_area_ha: joi.number(),
    overlap_area_sqm: joi.number(),
    overlap_percentage: joi.number()
  })
  // Kept .unknown(true), and the overlap figures optional, so an additive
  // change to the boundary check API's EDP attributes doesn't 400 users
  // mid-journey — the view already renders each overlap figure
  // conditionally. label and edpId are required: the boundary check API
  // always sends both on an intersecting EDP, and edpId is what later
  // requests use to say which EDP they are for.
  .unknown(true)

/**
 * Loose wire-format check of the impact-assessor's /check-boundary reply,
 * used by nrf-backend before re-serving the response.
 */
export const boundaryCheckResponseSchema = joi
  .object({
    boundaryGeometryOriginal: requiredGeometryObject,
    boundaryGeometryWgs84: requiredGeometryObject,
    intersectingEdps: joi.array().required(),
    intersectingExcludedAreas: joi.array().required(),
    boundaryMetadata: joi.any()
  })
  .unknown(true)

/**
 * Detailed shape nrf-frontend requires before saving the boundary check to
 * session — the value of payload.boundaryGeojson on the save-boundary route.
 */
export const boundaryGeojsonSchema = joi
  .object({
    intersectingEdps: joi.array().items(intersectingEdpItem).required(),
    intersectingExcludedAreas: joi
      .array()
      .items(joi.string().max(maxExcludedAreaNameLength))
      .required(),
    boundaryGeometryWgs84: requiredGeometryObject,
    boundaryMetadata: boundaryMetadataSchema.required(),
    boundaryGeometryOriginal: requiredGeometryObject
  })
  .required()
