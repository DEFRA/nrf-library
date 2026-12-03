import joi from 'joi'

export const maxDefraIdLength = 255

/**
 * A Defra ID user or organisation id. Defra ID issues GUIDs, but this only
 * holds the id to a safe character set, so the Defra ID stub's and tests' ids
 * still pass while markup cannot be stored.
 * @type {import('joi').StringSchema}
 */
export const defraIdSchema = joi
  .string()
  .trim()
  .max(maxDefraIdLength)
  .pattern(/^[\w-]+$/)
  .required()
