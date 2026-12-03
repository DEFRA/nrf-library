import joi from 'joi'

import { organisationRelationshipTypes } from '../../constants/request-to-use-user-types/index.js'
import { addressSchema } from '../address/index.js'
import { defraIdSchema } from '../defra-id/index.js'
import { emailSchema } from '../email/index.js'
import { levyCalculationSchema } from '../levy-calculation/index.js'
import { planningTypeSchema } from '../quote-answers/index.js'
import { referenceParam } from '../reference-patterns/index.js'
import { sanitizedText } from '../sanitized-text/index.js'

export const maxFullNameLength = 255

/**
 * The developer's full name: the name an agent types for the developer, or the
 * Defra ID name of an employee or individual. A form adds its own messages.
 * @type {import('joi').StringSchema}
 */
export const developerFullNameSchema = sanitizedText(maxFullNameLength)
  .min(1)
  .required()

/**
 * The signed-in user's Defra ID profile, which nrf-frontend relays from the
 * Defra ID token. Names are optional because a Defra ID account may have none.
 * @type {import('joi').ObjectSchema}
 */
export const requestToUseUserSchema = joi.object({
  defraId: defraIdSchema,
  email: emailSchema,
  firstName: sanitizedText(maxFullNameLength).allow('').optional(),
  lastName: sanitizedText(maxFullNameLength).allow('').optional()
})

/**
 * The developer's organisation the user signed in under: an employee's
 * employer, or the developer an agent acts for. An individual has none.
 * @type {import('joi').ObjectSchema}
 */
export const requestToUseOrganisationSchema = joi.object({
  defraId: defraIdSchema,
  name: sanitizedText(maxFullNameLength).min(1).required(),
  relationshipType: joi
    .string()
    .valid(...organisationRelationshipTypes)
    .required()
})

/**
 * The amendment answers that apply: isOriginalNrl only for an amendment, and
 * the original reference only when the original permission was committed to
 * the levy. An answer that does not apply is rejected, because the session can
 * still hold answers given before the user changed an earlier one.
 * @type {import('joi').ObjectSchema}
 */
export const amendmentSchema = joi.object({
  isAmendment: joi.boolean().required(),
  isOriginalNrl: joi.boolean().when('isAmendment', {
    is: true,
    then: joi.required(),
    otherwise: joi.forbidden()
  }),
  originalNrlReference: referenceParam.when('isOriginalNrl', {
    is: true,
    then: joi.required(),
    otherwise: joi.forbidden()
  })
})

/**
 * The quote answers as they stand in the user's session, which they may have
 * changed since the quote was created.
 * @type {import('joi').ObjectSchema}
 */
export const requestToUseQuoteAnswersSchema = joi.object({
  planningType: planningTypeSchema
})

/**
 * The payload nrf-frontend sends and nrf-backend validates when the user
 * completes request to use and the commitment certificate is created.
 * @type {import('joi').ObjectSchema}
 */
export const commitmentCertificateSchema = joi.object({
  createCommitmentCertificate: joi.boolean().valid(true).required(),
  levy: levyCalculationSchema.required(),
  user: requestToUseUserSchema.required(),
  organisation: requestToUseOrganisationSchema.optional(),
  developerFullName: developerFullNameSchema,
  address: addressSchema.required(),
  amendment: amendmentSchema.required(),
  quote: requestToUseQuoteAnswersSchema.required()
})
