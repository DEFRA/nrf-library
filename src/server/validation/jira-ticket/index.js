import joi from 'joi'

// A Jira issue key of the NRF2 project: 'NRF2-' followed by one to ten digits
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
  .max(maxJiraTicketLength)
  .pattern(jiraTicketPattern)
  .required()
