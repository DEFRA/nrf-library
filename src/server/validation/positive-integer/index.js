import joi from 'joi'

// The largest value of a Postgres INT column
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
