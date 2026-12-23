import hapiPulse from 'hapi-pulse'

const tenSeconds = 10 * 1000

/**
 * Create the hapi-pulse graceful-shutdown plugin registration object.
 *
 * Shared between nrf-backend, nrf-frontend and nrf-admin-frontend, which
 * each pass their own logger singleton.
 *
 * @param {import('pino').Logger} logger - the repo's logger
 * @param {object} [options]
 * @param {number} [options.timeout=10000] - shutdown timeout in ms
 * @returns {{ plugin: typeof hapiPulse, options: { logger: import('pino').Logger, timeout: number } }}
 * the plugin registration object
 */
export function createPulse(logger, { timeout = tenSeconds } = {}) {
  return {
    plugin: hapiPulse,
    options: {
      logger,
      timeout
    }
  }
}
