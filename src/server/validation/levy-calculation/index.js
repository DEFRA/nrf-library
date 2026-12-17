import joi from 'joi'

// The largest value of a Postgres INT column, which the levy units are saved to
export const maxInteger = 2147483647

/**
 * A whole number of at least 1 that fits a Postgres INT column, such as a
 * count of housing units or an id.
 * @type {import('joi').NumberSchema}
 */
export const positiveIntegerSchema = joi
  .number()
  .integer()
  .min(1)
  .max(maxInteger)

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

/**
 * The levy calculation the impact assessor returns when it recalculates the
 * levy for request to use: nrf-frontend keeps it in the session and sends it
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
    calculatorVersion: modelVersionSchema
  })
  .unknown()
