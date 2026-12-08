// The planning permission types a quote can be for: the radios items in
// nrf-frontend, and the display text for a saved planning type wherever it is
// shown. The values are what nrf-backend stores.
export const planningTypeOptions = [
  { value: 'full-planning-permission', text: 'Full planning permission' },
  { value: 'hybrid-planning-permission', text: 'Hybrid planning permission' },
  { value: 'outline-planning-permission', text: 'Outline planning permission' },
  { value: 'other', text: 'Other' }
]

export const planningTypeLabels = new Map(
  planningTypeOptions.map(({ value, text }) => [value, text])
)
