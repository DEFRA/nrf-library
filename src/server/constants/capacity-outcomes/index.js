// The outcome of a capacity check for a request to use, which nrf-backend
// returns and nrf-frontend acts on, cf. QUOTE_ACCESS_STATUS. Values are
// snake_case on the wire.
export const CAPACITY_OUTCOMES = {
  enoughCapacity: 'enough_capacity',
  notEnoughCapacity: 'not_enough_capacity',
  // An amendment whose original commitment certificate already covers all
  // its units, so it needs no capacity of its own
  originalCoversUnits: 'original_covers_units'
}
