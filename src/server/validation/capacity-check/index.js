import joi from 'joi'
import { positiveIntegerSchema } from '../positive-integer/index.js'
import { referenceParam } from '../reference-patterns/index.js'

/**
 * The capacity check payload nrf-frontend sends and nrf-backend validates.
 * originalNrlReference is sent for an amendment of a committed permission,
 * so only the units added to its original certificate are checked. edpId is
 * the EDP the boundary lies in, as the boundary check reported it.
 * @type {import('joi').ObjectSchema}
 */
export const capacityCheckSchema = joi.object({
  housingUnits: positiveIntegerSchema.required(),
  originalNrlReference: referenceParam.optional(),
  edpId: positiveIntegerSchema.required()
})
