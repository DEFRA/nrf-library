import { createServer } from 'node:http'
import { vi } from 'vitest'
import { getRequestFromService } from './index.js'

const quotePath = '/quotes/NRL-123456'
// Wreck rejects a 4xx or 5xx response with this message
const notFoundMessage = 'Response Error: 404 Not Found'

/** The last request the test server received. */
let received

const server = createServer((request, response) => {
  received = { url: request.url, headers: request.headers }
  if (request.url === '/missing') {
    response.writeHead(404, { 'content-type': 'application/json' })
    response.end(JSON.stringify({ message: 'Not found' }))
    return
  }
  response.writeHead(200, { 'content-type': 'application/json' })
  response.end(JSON.stringify({ status: 'ok' }))
})

const urlFor = (path) => `http://localhost:${server.address().port}${path}`

describe('#getRequestFromService', () => {
  beforeAll(async () => {
    await new Promise((resolve) => server.listen(0, resolve))
  })

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve))
  })

  beforeEach(() => {
    received = undefined
  })

  it('should GET the url with the headers and return the parsed JSON', async () => {
    const result = await getRequestFromService({
      url: urlFor(quotePath),
      headers: { 'x-api-key': 'secret' },
      logger: { error: vi.fn() }
    })

    expect(received.url).toBe(quotePath)
    expect(received.headers['x-api-key']).toBe('secret')
    expect(result.payload).toEqual({ status: 'ok' })
  })

  it('should send no extra headers when none are provided', async () => {
    await getRequestFromService({
      url: urlFor('/health'),
      logger: { error: vi.fn() }
    })

    expect(Object.keys(received.headers)).toEqual(['host', 'connection'])
  })

  describe('On failure', () => {
    it('should log with the custom error message and rethrow', async () => {
      const logger = { error: vi.fn() }

      await expect(
        getRequestFromService({
          url: urlFor('/missing'),
          logger,
          errorMessage: 'GET request to backend failed'
        })
      ).rejects.toThrow(notFoundMessage)

      expect(logger.error).toHaveBeenCalledWith(
        expect.objectContaining({ message: notFoundMessage }),
        'GET request to backend failed'
      )
    })

    it('should log with the default error message when none is provided', async () => {
      const logger = { error: vi.fn() }

      await expect(
        getRequestFromService({ url: urlFor('/missing'), logger })
      ).rejects.toThrow(notFoundMessage)

      expect(logger.error).toHaveBeenCalledWith(
        expect.objectContaining({ message: notFoundMessage }),
        'Service request failed'
      )
    })
  })
})
