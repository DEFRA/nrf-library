import joi from 'joi'
import { positiveIntegerSchema } from '../levy-calculation/index.js'
import { referenceParam } from '../reference-patterns/index.js'

// The EDP the impact assessor prices a levy for when none is given
export const defaultEdpId = 1

/**
 * The capacity check payload nrf-frontend sends and nrf-backend validates.
 * originalNrlReference is sent for an amendment of a committed permission,
 * so only the units added to its original certificate are checked.
 * @type {import('joi').ObjectSchema}
 */
export const capacityCheckSchema = joi.object({
  housingUnits: positiveIntegerSchema.required(),
  originalNrlReference: referenceParam.optional(),
  edpId: positiveIntegerSchema.default(defaultEdpId)
})
