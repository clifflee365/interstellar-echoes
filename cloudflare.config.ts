import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'interstellar-echoes',
    entrypoint: './worker.mjs',
    compatibilityDate: '2026-12-13',
    domains: ['interstellar-echoes.ai72labs.com'],
    workersDev: false,
    previewUrls: false,
    assets: { runWorkerFirst: ['/api/*', '/audio/xingji-music.m4a'], notFoundHandling: 'none' },
    env: {
      ASSETS: bindings.assets(),
      GEMINI_API_KEY: bindings.secret(),
      GEMINI_MODEL: bindings.text('gemini-4-neon'),
      PLAYER_LIMIT: bindings.rateLimit({ namespace: '9273101', simple: { limit: 10, period: 60 } }),
      RADIO_LIMIT: bindings.rateLimit({ namespace: '9273102', simple: { limit: 30, period: 60 } })
    },
    observability: {
      enabled: true,
      headSamplingRate: 0.1,
      redactQueryString: true,
      traces: { enabled: true, headSamplingRate: 0.01 }
    }
  }
})
