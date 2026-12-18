import { validEdp } from './boundary-check.js'

export const validLevy = {
  calculationDate: '2026-11-02T10:15:00.000Z',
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
