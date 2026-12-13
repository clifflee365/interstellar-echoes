import { askGemini, parseTurn } from './gemini.mjs'

const json = (status, body) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
})
const error = (status, code) => json(status, { error: code })

async function readTurn(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > 65536) return null
  const decoder = new TextDecoder()
  let text = '', size = 0
  for await (const chunk of request.body) {
    size += chunk.byteLength
    if (size > 65536) return null
    text += decoder.decode(chunk, { stream: true })
  }
  return parseTurn(text + decoder.decode())
}

// Static assets are served by Cloudflare before this handler, except for /api/*.
export default {
  async fetch(request, env) {
    const { pathname, origin } = new URL(request.url)
    const key = env.GEMINI_API_KEY?.trim()
    const model = env.GEMINI_MODEL || 'gemini-4-neon'
    if (pathname === '/api/status' && ['GET', 'HEAD'].includes(request.method)) {
      return json(200, { configured: Boolean(key), model })
    }
    if (pathname !== '/api/chat') return error(404, 'not_found')
    if (request.method !== 'POST') return error(405, 'invalid_request')
    if (request.headers.get('Origin') !== origin ||
        ![null, 'same-origin'].includes(request.headers.get('Sec-Fetch-Site'))) {
      return error(403, 'forbidden')
    }
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return error(415, 'invalid_request')
    }
    const turn = await readTurn(request).catch(() => null)
    if (!turn) return error(400, 'invalid_request')
    if (!key) return error(503, 'not_configured')
    const player = request.headers.get('CF-Connecting-IP') || 'unknown'
    if (!(await env.PLAYER_LIMIT.limit({ key: player })).success ||
        !(await env.RADIO_LIMIT.limit({ key: 'interstellar-echoes' })).success) {
      return error(429, 'rate_limited')
    }
    const { status, body } = await askGemini(turn, { key, model, fetchImpl: fetch, signal: request.signal })
    return json(status, body)
  }
}
