// The kinds of extra access an internal staff member can be given, shared
// between nrf-backend (which validates and stores them), nrf-frontend (which
// checks them) and nrf-admin-frontend (which manages them), cf.
// QUOTE_ACCESS_STATUS. Values are snake_case on the wire.
export const INTERNAL_STAFF_ACCESS_TYPES = {
  commitmentCertificate: 'commitment_certificate'
}
