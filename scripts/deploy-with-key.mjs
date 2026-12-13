// Install or rotate just the Gemini secret. Ordinary updates use npm run deploy.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { parseEnv } from 'node:util'
import { spawnSync } from 'node:child_process'

const key = (process.env.GEMINI_API_KEY || parseEnv(readFileSync('.env', 'utf8')).GEMINI_API_KEY)?.trim()
if (!key) throw new Error('GEMINI_API_KEY is missing')
const dir = mkdtempSync(join(tmpdir(), 'echoes-secret-'))
try {
  const file = join(dir, 'bindings.json')
  writeFileSync(file, JSON.stringify({ GEMINI_API_KEY:key }), { mode:0o600 })
  const args = ['deploy', '--secrets-file', file]
  if (process.argv.includes('--dry-run')) args.push('--dry-run')
  if (process.argv.includes('--prebuilt')) args.push('--prebuilt')
  const result = spawnSync('cf', args, { stdio:'inherit' })
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
} finally {
  rmSync(dir, { recursive:true, force:true })
}
