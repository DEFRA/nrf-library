import joi from 'joi'

// The length of the quotes.boundary_filename column
export const maxBoundaryFilenameLength = 255

/**
 * A file name drawn from a small allowlist: letters, digits, spaces, dots,
 * underscores, hyphens and parentheses, with at least one letter or digit. So
 * there are no angle brackets, quotes, path separators, percent-encoding or
 * control characters, and a name cannot be only dots. The length limit is
 * taken from maxBoundaryFilenameLength, so the two cannot drift apart.
 */
export const safeFilenamePattern = new RegExp(
  `^(?=.*[A-Za-z0-9])[A-Za-z0-9 ._()-]{1,${maxBoundaryFilenameLength}}$`
)

/**
 * A user-supplied file name to save or show, trimmed and held to
 * safeFilenamePattern. A consumer adds `.required()` and its own messages.
 * @type {import('joi').StringSchema}
 */
export const safeFilenameSchema = joi
  .string()
  .trim()
  // Checked before the pattern, so an over-long name fails as too long
  .max(maxBoundaryFilenameLength)
  .pattern(safeFilenamePattern)
