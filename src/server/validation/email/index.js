import joi from 'joi'

export const maxEmailLength = 254

/**
 * An email address, as nrf-frontend accepts it on its forms and nrf-backend
 * accepts it in a payload. TLD validation is off, and spaces are rejected by
 * their own rule ahead of the format check, so a consumer can give them their
 * own message. Add messages with `.messages()`.
 * @type {import('joi').StringSchema}
 */
export const emailSchema = joi
  .string()
  .trim()
  .max(maxEmailLength)
  .pattern(/^\S*$/)
  .email({ tlds: { allow: false } })
  .required()
