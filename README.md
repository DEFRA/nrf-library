# nrf-library

Shared library for NRF projects, installable directly from GitHub.

- [Installation and use](docs/usage/installation.md)
- [Releasing a new version of nrf-library](docs/usage/release-version.md)

## Code utilities

- [retryAsyncOperation](./src/server/utils/retry-async-operation/index.js) - a wrapper function to retry any async operation with configurable interval / retry count
- [formatCurrencyPrecise](./src/server/utils/format-currency-precise/index.js) - formats a currency value with up to four decimal places, for levy figures that need more precision than whole pence
- [formatCurrency](./src/server/utils/format-currency/index.js) - formats a currency value with two decimal places (sits beside `formatCurrencyPrecise`; registered as a Nunjucks filter by nrf-frontend and nrf-admin-frontend). Takes an options object (`locale`, `currency`, `hideZeroPence`); set `hideZeroPence: true` to drop the pence from whole-pound amounts (£21,650 rather than £21,650.00)
- [formatDate](./src/server/utils/format-date/index.js) - formats a date as the GOV.UK style guide writes it, e.g. `1 February 2023` (no weekday, ordinal or leading zero), in the process's local time zone. A missing value (`null`, `undefined` or `''`) gives `–`, overridden with `noValuePlaceholder`; a present value that is not a date throws, and a number such as `Date.now()` is not accepted. Convert a UTC timestamp to UK time first
- [formatDateTime](./src/server/utils/format-date/index.js) - formats a date and time with the full month name, e.g. `8 September 2026 at 08:35`, in the process's local time zone; `shortMonth: true` gives `8 Sep 2026 at 08:35`. Missing and invalid values, `noValuePlaceholder` and the time zone caveat are as for `formatDate`
- [formatNumber](./src/server/utils/format-number/index.js) - formats a number with a comma between thousands and keeps every decimal place, e.g. `1,200` and `9,876.25`. It never rounds a value of up to twenty decimal places, so pass a stored value rather than a figure added up in JavaScript (`0.1 + 0.2` shows as `0.30000000000000004`). A missing value (`null`, `undefined` or `''`) gives `undefined`, so a summary list can leave its row out; any other value is read as a number, so text that is not numeric gives `NaN`
- [formatAddress](./src/server/utils/format-address/index.js) - the request to use address, one value per line with blanks dropped: escaped summary list html by default, or plain text joined by commas with `{ singleLine: true }`; used by nrf-frontend's answer pages and nrf-admin-frontend's quote page
- [yesNo](./src/server/utils/yes-no/index.js) - the display text (`Yes` / `No`) of a stored boolean answer, from `yesNoOptions`; undefined when the answer was not given
- [getGitHash](./src/server/utils/git-hash/index.js) - resolves the deployed git hash from the `GIT_HASH` env var or the `.git-hash` file written by CI

## Observability

Logging, tracing and metrics helpers are under `src/server/observability`. They are plain factories returning plugin registration objects — shared registration machinery is a possible future addition:

- [structureErrorForECS](./src/server/observability/log-formatters/index.js) - structures an error for ECS logging (message, stack trace, type, code and http context), wired into each repo's local logger-options
- [buildLogger](./src/server/observability/build-logger/index.js) - builds a pino logger from repo-local options; each repo keeps its own singleton `createLogger` around it
- [createRequestLogger](./src/server/observability/request-logger/index.js) - creates the hapi-pino request-logging registration object from repo-local options (extra options such as admin's `ignoreFunc` can be passed alongside)
- [createRequestTracing](./src/server/observability/request-tracing/index.js) - creates the `@defra/hapi-tracing` registration object for a configured tracing header
- [createPulse](./src/server/observability/pulse/index.js) - creates the hapi-pulse graceful-shutdown registration object (10s timeout by default)
- [createMetricsCounter](./src/server/observability/metrics/index.js) - creates an AWS embedded-metrics counter with a per-call enabled gate (boolean or thunk). Metric failures are logged and swallowed (metrics must never break the app); pass a `logger` for visibility — with none, failures are swallowed silently, so make that a conscious choice per repo

## Service clients

Service-to-service client helpers are under `src/server/service-clients`. They are plain functions taking resolved config values — the library never reads repo config:

- [buildServiceHeaders](./src/server/service-clients/service-headers/index.js) - builds the trace + service-key headers for a service-to-service call (replaces six hand-rolled copies across the three repos); pass a custom `serviceKeyHeaderName` for non-`x-api-key` headers such as the impact assessor's `x-data-sync-token`
- [getRequestFromService](./src/server/service-clients/service-request/index.js) - the shared GET core of the nrf-backend clients (Wreck get with json, logging and rethrowing with a caller-supplied message); the frontend's POST/PATCH support and the admin DELETE stay repo-local
- [wreckErrorContext](./src/server/service-clients/wreck-error-context/index.js) - unwraps `statusCode` / `responsePayload` from a Wreck error for catch-block logging; callers keep their own message templates
- [serviceBaseUrl](./src/server/service-clients/service-base-url/index.js) - resolves a CDP service base URL: explicit config, else the CDP internal domain derived from `ENVIRONMENT`, else a local-dev default

## Validation schemas

Shared Joi schemas and patterns are under `src/server/validation`. Fragments a form uses carry no messages (bar the postcode's custom error codes); the consuming form adds its own with `.messages()`:

- [reference-patterns](./src/server/validation/reference-patterns/index.js) - the quote reference (`NRL-\d{6}`) and access-token patterns, plus matching Joi fragments for route params
- [email](./src/server/validation/email/index.js) - `emailSchema` and `maxEmailLength`: an email address as nrf-frontend's forms and nrf-backend's payloads both accept it (trimmed, at most 254 characters, no spaces, no TLD check)
- [quote-answers](./src/server/validation/quote-answers/index.js) - `planningTypeSchema` (one of `planningTypeOptions`) and `boundaryEntryTypeSchema` (`draw` or `upload`)
- [sanitized-text](./src/server/validation/sanitized-text/index.js) - `sanitizedText(max)`: free text, trimmed, with angle brackets stripped so markup cannot be stored, and the length limit applied to what is left; chain `.min(1)` to reject text that is empty once sanitised
- [postcode](./src/server/validation/postcode/index.js) - `postcodeSchema` and `maxPostcodeLength`: a UK postcode, normalised (uppercase, punctuation stripped, at most one space before the inward code) and checked for letters, digits and length
- [address](./src/server/validation/address/index.js) - `addressSchema` and `maxAddressLineLength`: the request to use address (sanitised lines, the first line, town or city and postcode required, `postcodeSchema` for the postcode); a form takes each field with `addressSchema.extract('<field>')` and adds its own messages
- [defra-id](./src/server/validation/defra-id/index.js) - `defraIdSchema` and `maxDefraIdLength`: a Defra ID user or organisation id, held to a safe character set rather than a GUID so the stub's and tests' ids pass
- [positive-integer](./src/server/validation/positive-integer/index.js) - `positiveIntegerSchema`: a whole number from 1 that fits a Postgres INT column (`maxInteger`), for counts and ids
- [levy-calculation](./src/server/validation/levy-calculation/index.js) - `levyCalculationSchema`: the levy the impact assessor's levy endpoint returns, with the EDP it priced, which nrf-backend saves when a quote is created and nrf-frontend keeps in the session in request to use (forking `calculationDate` with `.raw()`); plus `maxEdpNameLength`, which nrf-backend's quote results schema also uses, and the parts the levy is built from (`levyCalculationFields`, `currencySchema` and `modelVersionSchema`)
- [request-to-use](./src/server/validation/request-to-use/index.js) - `commitmentCertificateSchema`: the payload nrf-frontend sends and nrf-backend validates when request to use is completed, with the template version of the certificate's wording (optional, 1 by default), and each of its parts (`requestToUseUserSchema`, `requestToUseOrganisationSchema`, `developerFullNameSchema`, `amendmentSchema`, `requestToUseQuoteAnswersSchema`, `reassessImpactSchema` with `requestToUseBoundarySchema`)
- [safe-filename](./src/server/validation/safe-filename/index.js) - `safeFilenameSchema`, `safeFilenamePattern` and `maxBoundaryFilenameLength`: a user-supplied file name, trimmed and held to an allowlist (letters, digits, spaces, dots, underscores, hyphens and parentheses, with at least one letter or digit) of at most 255 characters, as nrf-backend checks an uploaded boundary's file name
- [boundary-check](./src/server/validation/boundary-check/index.js) - the impact assessor's boundary-check response object (a loose wire-format check for nrf-backend and the detailed shape nrf-frontend saves to session, in which each intersecting EDP has its `label` and `edpId`), plus `GEOJSON_TYPES`, the GeoJSON types a geometry may have, and `requiredGeometryObject`, which checks a geometry has one of them, for nrf-backend's own geometry schema
- [capacity-check](./src/server/validation/capacity-check/index.js) - `capacityCheckSchema`: the payload nrf-frontend sends and nrf-backend validates to check an EDP has capacity left for a request to use (housing units, the original NRL reference for an amendment, and the EDP the boundary lies in)
- [jira-ticket](./src/server/validation/jira-ticket/index.js) - `jiraTicketSchema`, `jiraTicketPattern` and `maxJiraTicketLength`: a Jira ticket reference in upper case, `NRF2-` plus one to ten digits (at most 15 characters), as nrf-admin-frontend's forms accept it and nrf-backend stores it

## Constants

Red line boundary errors and constants are under `src/server/constants`:

- [statusCodes](./src/server/constants/status-codes/index.js) - the shared HTTP status code map (union of the three repos' former local maps; `found` for 302)
- [planningTypeOptions](./src/server/constants/planning-type-options/index.js) - the planning permission types: nrf-frontend's radios items, and the display text for a saved planning type in nrf-admin-frontend
- [yesNoOptions](./src/server/constants/yes-no-options/index.js) - the items of a yes/no radios question, re-exported by each nrf-frontend yes/no page's `options.js`
- [organisationRelationshipTypes and requestToUseUserTypes](./src/server/constants/request-to-use-user-types/index.js) - the lowercase relationship types nrf-backend saves (`employee`, `agent`), and with `individual` the user types nrf-frontend resolves from the Defra ID relationship
- [BOUNDARY_ENTRY_TYPES](./src/server/constants/boundary-entry-types/index.js) - how the red line boundary was entered (`draw` or `upload`), the values `boundaryEntryTypeSchema` accepts
- [QUOTE_ACCESS_STATUS](./src/server/constants/quote-access-status/index.js) - the quote access token outcome contract shared by nrf-backend and nrf-frontend
- [INTERNAL_STAFF_ACCESS_TYPES](./src/server/constants/internal-staff-access-types/index.js) - the kinds of internal staff access shared by nrf-backend, nrf-frontend and nrf-admin-frontend
- [CAPACITY_OUTCOMES](./src/server/constants/capacity-outcomes/index.js) - the capacity check outcome contract nrf-backend returns and nrf-frontend acts on

## Lint and format settings

The team's settings and its own lint rules live here, in one place. Each service's tooling config switches to these in its own PR, deleting its own copy of `no-object-jsdoc-type`; until then a service keeps that copy and doesn't run the other rules or settings:

- [`@defra/nrf-library/eslint`](./eslint/index.js) - `nrfLintConfig({ mocks, routePaths })`: the team's rules and shared settings, to spread after neostandard's in `eslint.config.js`. Its own rules are `local/joi-bounded` (a Joi string or object with nothing bounding it), `local/no-inline-jsdoc-shape` (an inline JSDoc shape with 3 or more properties, which belongs in a `@typedef`), `local/no-module-scope-config` (a `config.get` that runs at import, in source), `local/no-object-jsdoc-type` (no `{object}` JSDoc types) and `local/no-path-or-ticket-in-comment`. Tests may not spy on or stub `fetch`, mock `@hapi/wreck` (simulate HTTP with MSW) or spy on `config.get` (use `config.set`). Existing violations go in the repo's `eslint-suppressions.json`. A block of your own that sets `no-restricted-syntax` after the spread replaces every shared selector for the files it matches, rather than adding to them
- [`@defra/nrf-library/prettier`](./prettier.js) - the Prettier settings, for `.prettierrc.js`
- [`@defra/nrf-library/stylelint`](./stylelint.js) - the stylelint settings, for `stylelint.config.js` (needs `stylelint-config-gds`)
