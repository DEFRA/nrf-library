import joi from 'joi'

import { postcodeSchema } from '../postcode/index.js'
import { sanitizedText } from '../sanitized-text/index.js'

export const maxAddressLineLength = 255

/**
 * The request to use address, as nrf-frontend's enter address page accepts it
 * and nrf-backend saves it. Every line is sanitised; the first line, the town
 * or city and the postcode are required. A form takes each field with
 * `addressSchema.extract('<field>')` and adds its own messages.
 * @type {import('joi').ObjectSchema}
 */
export const addressSchema = joi.object({
  addressLine1: sanitizedText(maxAddressLineLength).min(1).required(),
  addressLine2: sanitizedText(maxAddressLineLength).allow('').optional(),
  townOrCity: sanitizedText(maxAddressLineLength).min(1).required(),
  county: sanitizedText(maxAddressLineLength).allow('').optional(),
  postcode: postcodeSchema
})
