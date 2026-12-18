import {
  currencySchema,
  levyCalculationSchema,
  modelVersionSchema
} from './index.js'
import { maxInteger } from '../positive-integer/index.js'
import { validEdp } from '../../../test-utils/fixtures/boundary-check.js'

const calculationDate = '2026-11-02T10:15:00.000Z'

const levy = {
  calculationDate,
  provisionalAmount: 21650,
  inflationAdjustedAmount: 22300.5,
  originalBaseAmount: 20000,
  baseChargePerUnit: 2165,
  originalBaseChargePerUnit: 2000,
  calculatorVersion: 1,
  units: 10,
  edpId: validEdp.edpId,
  edpName: validEdp.label
}

describe('currencySchema', () => {
  it.each([0, 12.34])('should accept %s', (value) => {
    expect(currencySchema.validate(value).error).toBeUndefined()
  })

  it('should round an amount to the penny', () => {
    expect(currencySchema.validate(1.234).value).toBe(1.23)
  })

  it('should reject a negative amount', () => {
    expect(currencySchema.validate(-1).error.details[0].type).toBe('number.min')
  })
})

describe('modelVersionSchema', () => {
  it.each([
    ['version 0', 0, 'number.min'],
    ['a fractional version', 1.5, 'number.integer']
  ])('should reject %s', (_name, value, type) => {
    expect(modelVersionSchema.validate(value).error.details[0].type).toBe(type)
  })
})

describe('levyCalculationSchema', () => {
  it('should accept a levy calculation, converting the calculation date', () => {
    const { error, value } = levyCalculationSchema.validate(levy)

    expect(error).toBeUndefined()
    expect(value.calculationDate).toEqual(new Date(calculationDate))
  })

  it('should keep the calculation date string when forked with raw', () => {
    const schema = levyCalculationSchema.fork('calculationDate', (date) =>
      date.raw()
    )

    expect(schema.validate(levy).value.calculationDate).toBe(calculationDate)
  })

  it('should accept fields neither service records', () => {
    const { error, value } = levyCalculationSchema.validate({
      ...levy,
      inflationIndex: 1.03
    })

    expect(error).toBeUndefined()
    expect(value.inflationIndex).toBe(1.03)
  })

  it.each([
    ['the calculation date is not a date', { calculationDate: '2026-99-99' }],
    ['the provisional amount is missing', { provisionalAmount: undefined }],
    ['the base charge per unit is zero', { baseChargePerUnit: 0 }],
    [
      'the original base charge per unit is zero',
      { originalBaseChargePerUnit: 0 }
    ],
    ['there are no units', { units: 0 }],
    ['the units do not fit the database column', { units: maxInteger + 1 }],
    ['the calculator version is missing', { calculatorVersion: undefined }],
    ['the EDP id is missing', { edpId: undefined }],
    ['the EDP id is not positive', { edpId: 0 }],
    ['the EDP name is missing', { edpName: undefined }],
    [
      'the EDP name does not fit the database column',
      { edpName: 'x'.repeat(256) }
    ]
  ])('should reject a levy calculation when %s', (_name, overrides) => {
    expect(
      levyCalculationSchema.validate({ ...levy, ...overrides }).error
    ).toBeDefined()
  })
})
