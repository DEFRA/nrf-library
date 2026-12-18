import joi from 'joi'
import { positiveIntegerSchema } from '../positive-integer/index.js'

/**
 * A levy amount in pounds, to the penny.
 * @type {import('joi').NumberSchema}
 */
export const currencySchema = joi.number().precision(2).min(0).required()

/**
 * The version of the model or calculator that produced a levy calculation.
 * @type {import('joi').NumberSchema}
 */
export const modelVersionSchema = joi.number().integer().min(1).required()

/**
 * The levy calculation fields the impact assessor returns both in a quote's
 * results and when it recalculates the levy for request to use. Each payload
 * adds its own amount and version fields under its own names.
 */
export const levyCalculationFields = {
  calculationDate: joi.date().iso().required(),
  baseChargePerUnit: joi.number().precision(2).positive().required(),
  units: positiveIntegerSchema.required(),
  originalBaseAmount: currencySchema,
  originalBaseChargePerUnit: joi.number().precision(2).positive().required()
}

// The length of the EDP name columns nrf-backend saves it to
export const maxEdpNameLength = 255

/**
 * The levy calculation the impact assessor's levy endpoint returns, with the
 * EDP it priced. nrf-backend saves it as a levy history row when a quote is
 * created; in request to use nrf-frontend keeps it in the session and sends it
 * to nrf-backend, which saves it as the calculation the user committed to.
 * Fields neither service records (such as the inflation index fields) are
 * accepted. calculationDate is converted to a Date; a consumer that must keep
 * the string, such as a session, can fork it with `.raw()`.
 * @type {import('joi').ObjectSchema}
 */
export const levyCalculationSchema = joi
  .object({
    ...levyCalculationFields,
    provisionalAmount: currencySchema,
    inflationAdjustedAmount: currencySchema,
    calculatorVersion: modelVersionSchema,
    edpId: positiveIntegerSchema.required(),
    edpName: joi.string().max(maxEdpNameLength).required()
  })
  .unknown()
