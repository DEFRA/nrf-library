import joi from 'joi'

export const jiraTicketPattern = /^NRF2-\d{1,10}$/

export const maxJiraTicketLength = 15

/**
 * A Jira ticket reference in upper case, like NRF2-1234. A form that words its
 * own error checks `jiraTicketPattern` instead.
 * @type {import('joi').StringSchema}
 */
export const jiraTicketSchema = joi
  .string()
  .trim()
  // Checked before the pattern, so an over-long key fails as too long
  .max(maxJiraTicketLength)
  .pattern(jiraTicketPattern)
  .required()
