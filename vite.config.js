import { cpSync, globSync, rmSync } from 'node:fs'
import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

// Only stage the browser game. In particular, keep the reference PDF out of the upload.
const publicDir = '.cloudflare/game-assets'
rmSync(publicDir, { recursive: true, force: true })
for (const path of globSync([
  'index.html', '_headers', '*.js', 'game.css', 'audio/xingji-music.m4a',
  'art/*.png', 'art/orbit.svg', 'fonts/**/*.txt', 'fonts/*.woff2'
], { cwd: 'public' })) {
  if (!['art/relay.png', 'art/home.png'].includes(path)) cpSync('public/' + path, publicDir + '/' + path)
}

export default defineConfig({
  publicDir,
  plugins: [cloudflare()],
  build: { outDir: '.cloudflare/build' }
})
