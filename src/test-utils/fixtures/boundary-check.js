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
  boundaryMetadata: {
    area: { hectares: 1.5, acres: 3.71 },
    perimeter: { kilometres: 0.52, miles: 0.32 },
    centre: [-1.29, 52.63],
    bounds: {
      topLeft: [-1.3, 52.64],
      topRight: [-1.28, 52.64],
      bottomRight: [-1.28, 52.62],
      bottomLeft: [-1.3, 52.62]
    }
  }
}
