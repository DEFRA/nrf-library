import { boundaryEntryTypeSchema, planningTypeSchema } from './index.js'

describe('planningTypeSchema', () => {
  it.each([
    'full-planning-permission',
    'outline-planning-permission',
    'hybrid-planning-permission',
    'other'
  ])('should accept %s', (value) => {
    expect(planningTypeSchema.validate(value).error).toBeUndefined()
  })

  it.each([
    ['an unknown type', 'reserved-matters', 'any.only'],
    ['no type', undefined, 'any.required']
  ])('should reject %s', (_name, value, type) => {
    expect(planningTypeSchema.validate(value).error.details[0].type).toBe(type)
  })
})

describe('boundaryEntryTypeSchema', () => {
  it.each(['draw', 'upload'])('should accept %s', (value) => {
    expect(boundaryEntryTypeSchema.validate(value).error).toBeUndefined()
  })

  it.each([
    ['an unknown type', 'paste', 'any.only'],
    ['no type', undefined, 'any.required']
  ])('should reject %s', (_name, value, type) => {
    expect(boundaryEntryTypeSchema.validate(value).error.details[0].type).toBe(
      type
    )
  })
})
