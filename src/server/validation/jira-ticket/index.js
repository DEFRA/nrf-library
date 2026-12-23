import joi from 'joi'

const jiraProjectPrefix = 'NRF2-'

/**
 * The longest reference that is stored. The pattern takes its digit count from
 * this length, so the two cannot drift apart.
 */
export const maxJiraTicketLength = 15

export const jiraTicketPattern = new RegExp(
  `^${jiraProjectPrefix}\\d{1,${maxJiraTicketLength - jiraProjectPrefix.length}}$`
)

/**
 * A Jira ticket reference in upper case: the `NRF2-` prefix and digits, up
 * to `maxJiraTicketLength` in all. A form that words its own error checks `jiraTicketPattern` instead.
 * @type {import('joi').StringSchema}
 */
export const jiraTicketSchema = joi
  .string()
  .trim()
  // Checked before the pattern, so an over-long key fails as too long
  .max(maxJiraTicketLength)
  .pattern(jiraTicketPattern)
  .required()
