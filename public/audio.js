// One media element for the entire game. Changing scenes never seeks or reloads it.
const soundtrack = typeof Audio === 'function' ? new Audio('/audio/xingji-music.m4a') : null
let ctx, master, bus, felt, noise, suspendTimer
let volume = .45, scene = 'title'
const recent = new Map()
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const hidden = () => globalThis.document?.hidden === true

function syncMusic() {
  if (!soundtrack) return
  soundtrack.volume = volume
  if (!volume || hidden() || scene === 'silent') {
    soundtrack.pause()
  } else if (soundtrack.paused) {
    // Autoplay may be blocked. Retry inside a real user gesture.
    soundtrack.play()?.catch(() => {})
  }
}

if (soundtrack) {
  soundtrack.loop = true
  soundtrack.preload = 'auto'
  soundtrack.hidden = true
  document.body.append(soundtrack)
  document.addEventListener('visibilitychange', sync)
  // Touch browsers can require an activation later than pointerdown.
  document.addEventListener('click', syncMusic, true)
  window.addEventListener('pagehide', () => soundtrack.pause())
  window.addEventListener('pageshow', syncMusic)
}

function init() {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!Context) return
  ctx = new Context()
  master = ctx.createGain()
  master.gain.value = 0
  bus = ctx.createGain()
  bus.connect(master).connect(ctx.destination)

  // A soft stereo tail shared by the ship's instruments.
  const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 2.4), ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch)
    for (let i = Math.floor(.026 * ctx.sampleRate); i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3
    }
  }
  const room = ctx.createConvolver()
  room.buffer = impulse
  const tint = ctx.createBiquadFilter()
  tint.frequency.value = 3200
  const wet = ctx.createGain()
  wet.gain.value = .44
  bus.connect(tint).connect(room).connect(wet).connect(master)
  noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .5), ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const wave = partials => ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials))
  felt = wave([0, 1, .28, .1, .018, .03])
}

function note(dest, at, pitch, level, duration, slide) {
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(level, at + .009)
  env.gain.exponentialRampToValueAtTime(.00001, at + duration)
  env.connect(dest)
  const osc = ctx.createOscillator()
  osc.setPeriodicWave(felt)
  osc.frequency.setValueAtTime(hz(pitch), at)
  if (slide) osc.frequency.exponentialRampToValueAtTime(hz(pitch + slide), at + duration * .65)
  osc.connect(env)
  osc.start(at)
  osc.stop(at + duration + .01)
}

// A swell and its retreat.
function surf(dest, at) {
  const source = ctx.createBufferSource()
  const band = ctx.createBiquadFilter()
  const env = ctx.createGain()
  source.buffer = noise
  source.loop = true
  source.playbackRate.value = .73
  band.type = 'lowpass'
  band.Q.value = .35
  band.frequency.setValueAtTime(320, at)
  band.frequency.exponentialRampToValueAtTime(2400, at + 1.65)
  band.frequency.exponentialRampToValueAtTime(480, at + 6.3)
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(.17, at + 1.85)
  env.gain.exponentialRampToValueAtTime(.0001, at + 7)
  source.connect(band).connect(env).connect(dest)
  source.start(at)
  source.stop(at + 7)
}

function sync() {
  syncMusic()
  syncEffects()
}

function syncEffects() {
  if (!ctx) return
  clearTimeout(suspendTimer)
  const active = volume > 0 && !hidden()
  master.gain.setTargetAtTime(active ? volume : 0, ctx.currentTime, .015)
  if (!active) {
    suspendTimer = setTimeout(() => ctx.suspend().catch(() => {}), 95)
    return
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
}

// Cues are short so they can sit over the score without obscuring speech.
const cues = {
  surf:     [],
  rain:     [],
  rustle:   [],
  dot:      [[0,78,.23,.16]],
  dash:     [[0,72,.22,.53]],
  hover:    [[0, 81, .025, .12]],
  click:    [[0, 71, .085, .15], [.043, 76, .053, .18]],
  open:     [[0, 57, .085, .46], [.065, 64, .08, .42], [.13, 69, .061, .62]],
  message:  [[0, 74, .082, .36], [.095, 81, .055, .56]],
  pickup:   [[0, 78, .09, .32], [.072, 83, .08, .55], [.14, 90, .042, .72]],
  complete: [[0, 62, .12, 1.9], [.14, 69, .09, 1.6], [.28, 76, .08, 1.4], [.56, 78, .081, 2.2]],
  transmit: [[0, 69, .07, .17], [.09, 76, .064, .23], [.19, 81, .061, .45]],
  error:    [[0, 57, .086, .32], [.11, 52, .088, .44]],
  tune:     [[0, 78, .061, .19]],
  hit:      [[0, 44, .21, .44, -16]],
}

export const audio = {
  unlock() {
    if (hidden() || !volume) return
    syncMusic()
    if (ctx?.state === 'running') return
    try {
      if (!ctx) init()
      syncEffects()
    } catch {
      // Some embedded browsers disable audio entirely. Keep the game playable.
      ctx = null
    }
  },
  setVolume(value) {
    if (!Number.isFinite(value)) return
    volume = Math.max(0, Math.min(1, value))
    sync()
  },
  setScene(name) {
    if (scene === name) return
    scene = name
    syncMusic()
  },
  play(name) {
    if (!volume || hidden() || ctx?.state !== 'running' || !Object.hasOwn(cues, name)) return
    const now = ctx.currentTime
    if (now - recent.get(name) < (name === 'hover' ? .095 : .055)) return
    recent.set(name, now)
    if(name==='rain'||name==='rustle'){
      const field=ctx.createBufferSource(),wind=ctx.createBiquadFilter(),level=ctx.createGain()
      field.buffer=noise;field.loop=true;field.playbackRate.value=.86
      wind.type='bandpass';wind.frequency.value=name==='rain'?2400:880
      level.gain.value=0;level.gain.linearRampToValueAtTime(.086,now+.8)
      level.gain.exponentialRampToValueAtTime(.0001,now+7)
      field.connect(wind).connect(level).connect(bus)
      field.start(now);field.stop(now+7)
    }
    if (name === 'surf') {
      surf(bus, now)
      surf(bus, now + 2.8)
    }
    for (const [offset, pitch, level, duration, slide] of cues[name]) {
      note(bus, now + offset, pitch, level, duration, slide)
    }
    if (name === 'hit') {
      const burst = ctx.createBufferSource()
      burst.buffer = noise
      const filter = ctx.createBiquadFilter()
      filter.frequency.setValueAtTime(1260, now)
      filter.frequency.exponentialRampToValueAtTime(110, now + .31)
      const env = ctx.createGain()
      env.gain.setValueAtTime(.32, now)
      env.gain.exponentialRampToValueAtTime(.001, now + .42)
      burst.connect(filter).connect(env).connect(bus)
      burst.start()
    }
  },
}
