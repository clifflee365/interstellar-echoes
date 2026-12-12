// Tidewalker — original score. Each bar contains eight eighth notes.
// A shared harmony lets the melody reappear in different scenes.
const chords = {
  b: [35, 50, 57, 61, 66], // Bm9
  g: [31, 50, 55, 59, 66], // Gmaj7
  d: [38, 52, 54, 57, 62], // Dadd9
  a: [33, 52, 57, 59, 61], // Aadd9
  e: [40, 50, 55, 59, 66], // Em9
  f: [42, 52, 57, 61, 66], // F#m7
}

const scenes = {
  title:  { tempo: 66, bars: 'bgdaegba', level: 1 },
  bridge: { tempo: 58, bars: 'egbfegda', level: .62 },
  flight: { tempo: 98, bars: 'begfbeda', level: .9 },
  relay:  { tempo: 72, bars: 'ebgfegba', level: .67 },
  ending: { tempo: 62, bars: 'dgbagead', level: .95 },
}

const melody = [
  [66,,,, 73, 71,, 69],
  [,, 66,,,, 62],
  [64,, 66,,, 69],
  [, 64],
  [66,,, 71,, 69],
  [,, 66,, 62,,, 64],
  [61,, 62,, 66],
  [,,,, 64],
]

let ctx, master, bus, strings, felt, noise, score, timer, suspendTimer
let volume = .45, scene = 'title'
const recent = new Map()
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const hidden = () => globalThis.document?.hidden === true

function init() {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!Context) return
  ctx = new Context()
  master = ctx.createGain()
  master.gain.value = 0
  bus = ctx.createGain()
  bus.connect(master).connect(ctx.destination)

  // A soft stereo tail shared by the music and the ship's instruments.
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
  strings = wave([0, 1, .19, .075, .032])
  felt = wave([0, 1, .28, .1, .018, .03])
  globalThis.document?.addEventListener('visibilitychange', sync)
}

function note(dest, at, pitch, level, duration, {
  wave = felt, attack = .009, pan = 0, slide = 0, sustain = false,
} = {}) {
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(level, at + attack)
  if (sustain) {
    env.gain.linearRampToValueAtTime(level * .73, at + duration * .62)
    env.gain.linearRampToValueAtTime(0, at + duration)
  } else {
    env.gain.exponentialRampToValueAtTime(.00001, at + duration)
  }
  if (pan && ctx.createStereoPanner) {
    const panner = ctx.createStereoPanner()
    panner.pan.value = pan
    env.connect(panner).connect(dest)
  } else env.connect(dest)
  const osc = ctx.createOscillator()
  osc.setPeriodicWave(wave)
  osc.frequency.setValueAtTime(hz(pitch), at)
  if (slide) osc.frequency.exponentialRampToValueAtTime(hz(pitch + slide), at + duration * .65)
  osc.connect(env)
  osc.start(at)
  osc.stop(at + duration + .01)
}

// A swell and its retreat, from the recorded waves in the story.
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

function writeBeat({ name, tick, at, step, gain }) {
  const { bars } = scenes[name]
  const beat = tick % 8, bar = Math.floor(tick / 8) % bars.length
  const chord = chords[bars[bar]]
  if (!beat) {
    if (name === 'ending') surf(gain, at)
    // Overlap the previous bar as the new harmony swells in.
    chord.forEach((pitch, i) => {
      const pad = { wave: strings, attack: step * 2.6, sustain: true }
      if (!i) note(gain, at, pitch, .081, step * 10, pad)
      else {
        note(gain, at, pitch - .044, .023, step * 11, { ...pad, pan: -.58 })
        note(gain, at, pitch + .044, .023, step * 11, { ...pad, pan: .58 })
      }
    })
  }
  const arc = [1, 3, 2, 4, 3, 2, 4, 3]
  const key = (pitch, velocity, duration = 3.6) =>
    note(gain, at, pitch, velocity, duration, { pan: (beat - 3) * .095, attack: .016 })
  if (name === 'flight') {
    key(chord[arc[beat]] + 12, beat % 2 ? .044 : .068, 1.3)
    if (!(beat % 4)) key(chord[0] + 12, .092, 1.3)
  } else if (name === 'bridge' || name === 'relay') {
    if (beat === 3 || (!beat && bar % 2)) key(chord[2 + bar % 3] + 12, .067)
    if (name === 'relay' && !(beat % 4)) key(chord[1], .053, 1.25)
  } else {
    const pitch = melody[bar][beat]
    if (pitch) key(pitch, .112, 4.6)
    if (name === 'ending' && beat % 2) key(chord[arc[beat]] + 12, .036)
    if (tick % 128 >= 64 && beat === 6) key(chord[4] + 12, .042)
  }
}

function schedule() {
  const now = ctx.currentTime
  if (!score || !volume || hidden()) return
  if (score.at < now) score.at = now + .02
  while (score.at < now + .38) {
    writeBeat(score)
    score.tick++
    score.at += score.step
  }
}

function sync() {
  if (!ctx) return
  clearTimeout(suspendTimer)
  clearInterval(timer)
  const active = volume > 0 && !hidden()
  master.gain.setTargetAtTime(active ? volume : 0, ctx.currentTime, .015)
  if (!active) {
    suspendTimer = setTimeout(() => ctx.suspend().catch(() => {}), 95)
    return
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
  if (!score && scenes[scene]) {
    const gain = ctx.createGain()
    gain.gain.value = scenes[scene].level
    gain.connect(bus)
    score = { name: scene, at: ctx.currentTime + .025, step: 30 / scenes[scene].tempo, tick: 0, gain }
  }
  if (score) {
    schedule()
    timer = setInterval(schedule, 135)
  }
}

// Cues are short so they can sit over the score without obscuring speech.
const cues = {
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
    if (ctx?.state === 'running' || hidden() || !volume) return
    try {
      if (!ctx) init()
      sync()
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
    if (scene === name || (name !== 'silent' && !Object.hasOwn(scenes, name))) return
    scene = name
    if (score) {
      score.gain.gain.setTargetAtTime(0, ctx.currentTime, .12)
      score = null
    }
    sync()
  },
  play(name) {
    if (!volume || hidden() || ctx?.state !== 'running' || !Object.hasOwn(cues, name)) return
    const now = ctx.currentTime
    if (now - recent.get(name) < (name === 'hover' ? .095 : .055)) return
    recent.set(name, now)
    if (name === 'surf') {
      surf(bus, now)
      surf(bus, now + 2.8)
    }
    for (const [offset, pitch, level, duration, slide] of cues[name]) {
      note(bus, now + offset, pitch, level, duration, { slide })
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
