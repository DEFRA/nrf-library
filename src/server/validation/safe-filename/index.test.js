import { safeFilenameSchema } from './index.js'

const longestFilename = 'x'.repeat(255)

describe('safeFilenameSchema', () => {
  it.each(['site.geojson', 'Site boundary (v2)_final-1.kml', longestFilename])(
    'should accept %s',
    (filename) => {
      expect(safeFilenameSchema.validate(filename).error).toBeUndefined()
    }
  )

  it('should trim the name before checking its length', () => {
    const { error, value } = safeFilenameSchema.validate(
      `   ${longestFilename}   `
    )

    expect(error).toBeUndefined()
    expect(value).toBe(longestFilename)
  })

  it.each([
    ['longer than 255 characters', 'x'.repeat(256), 'string.max'],
    ['markup', 'site<script>.geojson', 'string.pattern.base'],
    ['a path', '../../../etc/passwd', 'string.pattern.base'],
    ['a Windows path', '..\\..\\cmd.exe', 'string.pattern.base'],
    ['a newline inside it', 'site\n.geojson', 'string.pattern.base'],
    ['only dots', '...', 'string.pattern.base'],
    ['empty', '', 'string.empty']
  ])('should reject a name that is %s', (_name, filename, type) => {
    expect(safeFilenameSchema.validate(filename).error.details[0].type).toBe(
      type
    )
  })
})
