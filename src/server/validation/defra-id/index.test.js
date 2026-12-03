import { defraIdSchema, maxDefraIdLength } from './index.js'

describe('defraIdSchema', () => {
  it('should allow ids of 255 characters', () => {
    expect(maxDefraIdLength).toBe(255)
    expect(defraIdSchema.validate('a'.repeat(255)).error).toBeUndefined()
  })

  it.each([
    ['a Defra ID GUID', '27d48d6c-6e94-f011-b4cc-000d3ac28f39'],
    ['a test id', 'defra-id_1']
  ])('should accept %s', (_name, value) => {
    expect(defraIdSchema.validate(value).error).toBeUndefined()
  })

  it.each([
    ['no id', undefined, 'any.required'],
    ['an empty id', '', 'string.empty'],
    ['an id that is too long', 'a'.repeat(256), 'string.max'],
    ['markup', '<script>', 'string.pattern.base'],
    ['a space inside the id', 'defra id', 'string.pattern.base']
  ])('should reject %s', (_name, value, type) => {
    expect(defraIdSchema.validate(value).error.details[0].type).toBe(type)
  })
})
