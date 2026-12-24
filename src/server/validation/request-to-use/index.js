import joi from 'joi'

import { BOUNDARY_ENTRY_TYPES } from '../../constants/boundary-entry-types/index.js'
import { organisationRelationshipTypes } from '../../constants/request-to-use-user-types/index.js'
import { addressSchema } from '../address/index.js'
import { boundaryGeojsonSchema } from '../boundary-check/index.js'
import { defraIdSchema } from '../defra-id/index.js'
import { emailSchema } from '../email/index.js'
import { levyCalculationSchema } from '../levy-calculation/index.js'
import { positiveIntegerSchema } from '../positive-integer/index.js'
import {
  boundaryEntryTypeSchema,
  planningTypeSchema
} from '../quote-answers/index.js'
import { referenceParam } from '../reference-patterns/index.js'
import { safeFilenameSchema } from '../safe-filename/index.js'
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
 * A boundary the user drew or uploaded in request to use, replacing the
 * quote's boundary: how it was entered, the boundary check result, and for an
 * upload the file name, held to the safe file name rule.
 * @type {import('joi').ObjectSchema}
 */
export const requestToUseBoundarySchema = joi.object({
  boundaryEntryType: boundaryEntryTypeSchema,
  boundaryGeojson: boundaryGeojsonSchema,
  boundaryFilename: safeFilenameSchema.when('boundaryEntryType', {
    is: BOUNDARY_ENTRY_TYPES.upload,
    then: joi.required(),
    otherwise: joi.forbidden()
  })
})

/**
 * Sent when the user changed the boundary or the housing units in request to
 * use, so the impact must be assessed again. The boundary is present only when
 * the user saved a new one; otherwise the quote's saved boundary is assessed.
 * @type {import('joi').ObjectSchema}
 */
export const reassessImpactSchema = joi.object({
  boundary: requestToUseBoundarySchema.optional()
})

/**
 * The payload nrf-frontend sends and nrf-backend validates when the user
 * completes request to use and the commitment certificate is created. The
 * template version is the number of the certificate's wording nrf-frontend
 * rendered, which only it knows: 1 unless it sends another.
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
  quote: requestToUseQuoteAnswersSchema.required(),
  reassessImpact: reassessImpactSchema.optional(),
  templateVersion: positiveIntegerSchema.default(1)
})
