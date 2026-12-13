import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { createGameServer } from '../server.mjs'

const user = { robot: 'TARS', lang: 'zh', message: '我们在哪儿？' }
const key = 'test-key-never-send'

async function start(t, options) {
  const server = createGameServer({ fetchImpl: t.mock.fn(), ...options })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  const post = (turn = user, headers) => fetch(origin + '/api/chat', {
    method: 'POST', headers: { origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(turn)
  })
  return { origin, post }
}

test('serves game files only, including when a public symlink points outside', async t => {
  const temp = await realpath(await mkdtemp(join(tmpdir(), 'endurance-')))
  t.after(() => rm(temp, { recursive: true, force: true }))
  const root = join(temp, 'public')
  await mkdir(root)
  await writeFile(join(root, 'index.html'), 'play')
  await writeFile(join(temp, 'secret.js'), key)
  await symlink('../secret.js', join(root, 'link.js'))
  await writeFile(join(root, 'screenplay.pdf'), 'private reference')
  await symlink('screenplay.pdf', join(root, 'alias.txt'))
  const { origin } = await start(t, { root })
  const page = await fetch(origin)
  assert.equal(await page.text(), 'play')
  assert.match(page.headers.get('content-type'), /text\/html/)
  for (const path of ['/.env', '/server.mjs', '/link.js', '/..%2fsecret.js', '/screenplay.pdf', '/alias.txt']) {
    assert.equal((await fetch(origin + path)).status, 404)
  }
})

test('M4A playback supports HEAD, complete files, byte probes and seeking', async t => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'endurance-audio-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  await writeFile(join(root, 'track.m4a'), '0123456789')
  const { origin } = await start(t, { root })
  const url = origin + '/track.m4a'
  const head = await fetch(url, { method: 'HEAD', headers: { Range: 'bytes=0-1' } })
  assert.equal(head.status, 200)
  assert.equal(head.headers.get('content-type'), 'audio/mp4')
  assert.equal(head.headers.get('content-length'), '10')
  assert.equal(head.headers.get('accept-ranges'), 'bytes')
  assert.equal(await head.text(), '')
  const full = await fetch(url)
  assert.equal(full.status, 200)
  assert.equal(await full.text(), '0123456789')
  for (const [range, expected, body] of [
    ['0-1', '0-1', '01'], ['5-', '5-9', '56789'], ['-3', '7-9', '789'],
    ['9-11', '9-9', '9'], ['-20', '0-9', '0123456789']
  ]) {
    const part = await fetch(url, { headers: { Range: 'bytes=' + range } })
    assert.equal(part.status, 206)
    assert.equal(part.headers.get('content-type'), 'audio/mp4')
    assert.equal(part.headers.get('content-range'), 'bytes ' + expected + '/10')
    assert.equal(part.headers.get('content-length'), String(body.length))
    assert.equal(await part.text(), body)
  }
  for (const range of ['10-', '4-2', '-0', '-']) {
    const invalid = await fetch(url, { headers: { Range: 'bytes=' + range } })
    assert.equal(invalid.status, 416)
    assert.equal(invalid.headers.get('content-range'), 'bytes */10')
    assert.equal(await invalid.text(), '')
  }
})

test('offline status is explicit and a missing key makes no Gemini request', async t => {
  const fetchImpl = t.mock.fn()
  const { origin, post } = await start(t, { fetchImpl })
  const status = await fetch(origin + '/api/status')
  assert.equal(status.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await status.json(), { configured: false, model: 'gemini-4-neon' })
  const result = await post()
  assert.equal(result.status, 503)
  assert.deepEqual(await result.json(), { error: 'not_configured' })
  assert.equal(fetchImpl.mock.callCount(), 0)
})

test('sends scoped bilingual turns and returns only final model text', async t => {
  const fetchImpl = t.mock.fn(async () => Response.json({
    status: 'completed',
    steps: [
      { type: 'thought', content: [{ type: 'text', text: 'hidden' }] },
      { type: 'model_output', content: [
        { type: 'text', text: 'Hello, ' }, { type: 'image', text: 'ignore' }, { type: 'text', text: 'commander.' }
      ] }
    ]
  }))
  const { origin, post } = await start(t, { key, fetchImpl })
  const status = await fetch(origin + '/api/status')
  assert.deepEqual(await status.json(), { configured: true, model: 'gemini-4-neon' })
  const context = 'current chapter 1'
  const history = [{ role: 'user', text: 'Hi' }, { role: 'model', text: 'Welcome aboard' }]
  for (const turn of [user, { robot: 'CASE', lang: 'en', message: 'How are you?' }]) {
    const result = await post({ ...turn, context, history, model: 'bogus' })
    assert.deepEqual(await result.json(), { reply: 'Hello, commander.' })
    const [url, options] = fetchImpl.mock.calls.at(-1).arguments
    assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/interactions')
    assert.equal(options.headers['x-goog-api-key'], key)
    assert.equal(options.redirect, 'manual')
    assert.equal(options.headers['Api-Revision'], '2026-05-20')
    assert.ok(!options.body.includes(key))
    const data = JSON.parse(options.body)
    assert.equal(data.store, false)
    assert.equal(data.model, 'gemini-4-neon')
    assert.ok(data.system_instruction.startsWith('You are ' + turn.robot + ','))
    for (const name of ['Cooper', 'Murph', 'Endurance']) assert.ok(data.system_instruction.includes(name))
    assert.ok(!data.system_instruction.includes(context))
    assert.match(data.system_instruction, turn.lang === 'en' ? /Use English/ : /Use Simplified Chinese/)
    assert.deepEqual(JSON.parse(data.input), { context, history, message: turn.message })
  }
})

test('rejects other origins, oversized or malformed turns, and unexpected roles', async t => {
  const fetchImpl = t.mock.fn()
  const { post } = await start(t, { key, fetchImpl })
  assert.equal((await post(user, { origin: 'https://invalid.example' })).status, 403)
  assert.equal((await post(user, { 'Content-Type': 'text/plain' })).status, 415)
  for (const patch of [
    { message: ' ' }, { robot: 'third' }, { lang: 'xx' }, { message: 'a'.repeat(801) },
    { history: [{ role: 'system', text: 'hello' }] }, { context: 'a'.repeat(70000) }
  ]) assert.equal((await post({ ...user, ...patch })).status, 400)
  assert.equal(fetchImpl.mock.callCount(), 0)
})

test('maps upstream failures to safe errors and cancels requests on timeout', async t => {
  const replies = [
    new Response(key, { status: 403 }), new Response(key, { status: 429 }),
    Response.json({ status: 'completed', steps: [] }), new Response('invalid-json')
  ]
  const fetchImpl = async (_, { signal }) => replies.shift() ?? delay(5000, null, { signal })
  const { post } = await start(t, { key, fetchImpl, timeoutMs: 50 })
  for (const [status, error] of [[502, 'auth'], [429, 'rate_limited'], [502, 'no_reply'],
    [502, 'unavailable'], [504, 'timeout']]) {
    const result = await post()
    assert.equal(result.status, status)
    assert.deepEqual(await result.json(), { error })
  }
})

test('bounds concurrent generations and honors the server model override', async t => {
  const hold = Promise.withResolvers()
  const started = Promise.withResolvers()
  let calls = 0
  const fetchImpl = async (_, options) => {
    if (++calls === 2) started.resolve()
    await hold.promise
    const content = [{ type: 'text', text: JSON.parse(options.body).model }]
    return Response.json({ status: 'completed', steps: [{ type: 'model_output', content }] })
  }
  const { post } = await start(t, { key, fetchImpl, model: 'test-override' })
  const pending = [post(), post()]
  await started.promise
  const busy = await post()
  hold.resolve()
  assert.equal(busy.status, 429)
  assert.equal(calls, 2)
  for (const result of await Promise.all(pending)) {
    assert.deepEqual(await result.json(), { reply: 'test-override' })
  }
  assert.equal((await post()).status, 200)
})

test('detects Neon key updates on page refresh without exposing the key', async t => {
  const temp = await mkdtemp(join(tmpdir(), 'echo-env-'))
  t.after(() => rm(temp, {recursive:true,force:true}))
  const configFile = join(temp,'.env')
  const fetchImpl = async (_, opts) => Response.json({status:'completed',steps:[
    {type:'model_output',content:[{type:'text',text:opts.headers['x-goog-api-key']===key?'ok':'wrong key'}]}
  ]})
  const { origin,post } = await start(t, {configFile,fetchImpl})
  const status = async () => (await fetch(origin+'/api/status')).json()
  assert.equal((await status()).configured,false)
  await writeFile(configFile,'GEMINI_API_KEY='+key+'\nGEMINI_MODEL=gemini-4-neon')
  assert.deepEqual(await status(), {configured:true,model:'gemini-4-neon'})
  assert.deepEqual(await (await post()).json(),{reply:'ok'})
  await writeFile(configFile,'GEMINI_API_KEY=')
  assert.equal((await post()).status,503)
})

test('Gemini can select only a tool assigned to this operator and scene', async t=>{
  let action='winch'
  const fetchImpl=t.mock.fn(async ()=>Response.json({status:'completed',steps:[{
    type:'model_output',content:[{type:'text',text:JSON.stringify({action,reply:'Line ready.'})}]
  }]}))
  const {post}=await start(t,{key,fetchImpl})
  const turn={...user,robot:'CASE',operation:'ocean'}
  assert.equal((await post({...turn,robot:'TARS'})).status,400)
  assert.equal((await post({...turn,operation:'toString'})).status,400)
  assert.equal(fetchImpl.mock.callCount(),0)
  assert.deepEqual(await (await post(turn)).json(),{action:'winch',reply:'Line ready.'})
  const request=JSON.parse(fetchImpl.mock.calls[0].arguments[1].body)
  assert.deepEqual(request.response_format.schema.properties.action.enum,['winch','fins'])
  action='tank'
  assert.equal((await post(turn)).status,502)
})
