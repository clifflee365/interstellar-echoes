import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker.mjs'

const origin = 'https://interstellar-echoes.ai72labs.com'
const turn = { robot: 'CASE', lang: 'zh', message: '怎么对接？' }
const post = (env, body = turn, headers) => worker.fetch(new Request(origin + '/api/chat', {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
  body: JSON.stringify(body)
}), env)
const key = 'secret-for-tests'

test('Worker reports configuration without publishing secrets or reference files', async () => {
  const env = { GEMINI_API_KEY: key }
  const status = await worker.fetch(new Request(origin + '/api/status'), env)
  assert.equal(status.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await status.json(), { configured:true, model:'gemini-4-neon' })
  for (const path of ['/.env', '/file/Interstallar.pdf', '/server.mjs', '/api/unknown']) {
    assert.equal((await worker.fetch(new Request(origin+path), env)).status, 404)
  }
  assert.equal((await post({})).status, 503)
})

test('Worker validates origin, body and both rate limits before Gemini', async () => {
  const env = { GEMINI_API_KEY:key }
  assert.equal((await post(env, turn, { Origin: 'https://example.com' })).status, 403)
  assert.equal((await post(env, turn, { 'Sec-Fetch-Site':'cross-site' })).status, 403)
  assert.equal((await post(env, turn, { 'Content-Type':'text/plain' })).status, 415)
  assert.equal((await post(env, { ...turn, extra: 'x'.repeat(65536) })).status, 400)
  assert.equal((await post(env, { ...turn, robot: 'Murph' })).status, 400)
  env.PLAYER_LIMIT = { limit: async () => ({ success:false }) }
  assert.equal((await post(env)).status, 429)
  env.RADIO_LIMIT = env.PLAYER_LIMIT
  env.PLAYER_LIMIT = { limit: async () => ({ success:true }) }
  assert.equal((await post(env)).status, 429)
})

test('Worker forwards a valid crew request and returns just the reply', async t => {
  const allowed = { limit: async () => ({ success:true }) }
  const env = { GEMINI_API_KEY:key, PLAYER_LIMIT:allowed, RADIO_LIMIT:allowed }
  const outbound = t.mock.method(globalThis, 'fetch', async () => Response.json({
    status:'completed', steps:[{ type:'model_output', content:[{type:'text',text:'保持 68 转。'}] }]
  }))
  const response = await post(env)
  assert.deepEqual(await response.json(), { reply:'保持 68 转。' })
  const [url, options] = outbound.mock.calls[0].arguments
  assert.equal(new URL(url).hostname, 'generativelanguage.googleapis.com')
  assert.equal(options.headers['x-goog-api-key'], key)
  assert.match(JSON.parse(options.body).system_instruction, /^You are CASE,/)
})

test('Worker serves the bundled audio with playable range responses', async () => {
  const track = origin + '/audio/xingji-music.m4a'
  const env = { ASSETS:{ fetch: async url => {
    assert.equal(url, track)
    return new Response('0123456789', { headers:{ 'Content-Length':'10' } })
  } } }
  for (const [range, status, content, contentRange] of [
    [null,200,'0123456789',null], ['bytes=0-1',206,'01','bytes 0-1/10'],
    ['bytes=0-',206,'0123456789','bytes 0-9/10'], ['bytes=7-',206,'789','bytes 7-9/10'],
    ['bytes=14-',416,'','bytes */10']
  ]) {
    const response = await worker.fetch(new Request(track, { headers:range ? {Range:range} : {} }), env)
    assert.equal(response.status,status)
    assert.equal(response.headers.get('Content-Range'),contentRange)
    assert.equal(await response.text(),content)
  }
})
