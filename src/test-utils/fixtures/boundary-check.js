export const validEdp = {
  label: 'Norfolk Fens east',
  edpId: 1,
  overlap_area_ha: 12.5,
  overlap_area_sqm: 125000,
  overlap_percentage: 34.2
}

export const validBoundaryCheck = {
  boundaryGeometryOriginal: { type: 'Polygon' },
  boundaryGeometryWgs84: { type: 'Polygon' },
  intersectingEdps: [validEdp],
  intersectingExcludedAreas: ['Somerset Levels'],
  boundaryMetadata: { uprn: '123456789012' }
}
