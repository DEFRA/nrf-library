import { noPathOrTicketInComment } from './no-path-or-ticket-in-comment.js'
import { ruleTester } from '../src/test-utils/rule-tester.js'

const withComment = (comment) => `${comment}\nexport const a = 1\n`

ruleTester.run('no-path-or-ticket-in-comment', noPathOrTicketInComment, {
  valid: [
    withComment('// The session is read before the guard runs'),
    withComment(
      '// See https://github.com/DEFRA/cdp-documentation/blob/main/how-to/logging.md'
    ),
    withComment("/** @type {import('../common/helpers/postgres.js').Db} */"),
    withComment('// Reads the route-path module'),
    withComment('// Accepts .geojson/.kml/.json uploads')
  ],
  invalid: [
    {
      code: withComment('// See frontend/src/server/common/constants/foo.js'),
      errors: [{ messageId: 'filePath' }]
    },
    {
      code: withComment('/* mirrors quote/check-your-answers/index.njk */'),
      errors: [{ messageId: 'filePath' }]
    },
    {
      code: withComment('// Like the one in routes/boundary.test.js'),
      errors: [{ messageId: 'filePath' }]
    },
    {
      code: withComment('// Added for NRF2-1256'),
      errors: [{ messageId: 'jiraKey' }]
    }
  ]
})
