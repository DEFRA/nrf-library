import joi from 'joi'

import { planningTypeOptions } from '../../constants/planning-type-options/index.js'

/**
 * A planning type: one of the values of planningTypeOptions. Add messages with
 * `.messages()`.
 * @type {import('joi').StringSchema}
 */
export const planningTypeSchema = joi
  .string()
  .valid(...planningTypeOptions.map((option) => option.value))
  .required()

/**
 * How the red line boundary was entered: drawn on the map or uploaded as a file.
 * Add messages with `.messages()`.
 * @type {import('joi').StringSchema}
 */
export const boundaryEntryTypeSchema = joi
  .string()
  .valid('draw', 'upload')
  .required()
