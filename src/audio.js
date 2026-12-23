// Sound is generated in the browser with the Web Audio API, so there are no audio files to host.
// Browsers only allow audio after a tap, so unlock() must be called from a click handler.
let ctx = null
let master = null

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
}

export function setMuted(muted) {
  if (!ctx) return
  master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.05)
}

// One soft, bell-like note.
function tone(freq, start, dur = 1.4, vol = 0.22) {
  if (!ctx) return
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, start)
  g.gain.linearRampToValueAtTime(vol, start + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  g.connect(master)
  const a = ctx.createOscillator()
  a.type = 'sine'
  a.frequency.value = freq
  const b = ctx.createOscillator()
  b.type = 'triangle'
  b.frequency.value = freq * 2
  const bg = ctx.createGain()
  bg.gain.value = 0.25
  b.connect(bg).connect(g)
  a.connect(g)
  a.start(start)
  b.start(start)
  a.stop(start + dur + 0.05)
  b.stop(start + dur + 0.05)
}

// [frequency in Hz, length in beats]
const SONG = [
  [392, 0.75], [392, 0.25], [440, 1], [392, 1], [523.25, 1], [493.88, 2],
  [392, 0.75], [392, 0.25], [440, 1], [392, 1], [587.33, 1], [523.25, 2],
  [392, 0.75], [392, 0.25], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440, 2],
  [698.46, 0.75], [698.46, 0.25], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2],
]

// Music-box version of the birthday song.
export function melody() {
  if (!ctx) return
  const beat = 0.5
  let t = ctx.currentTime + 0.25
  for (const [f, beats] of SONG) {
    tone(f, t, 1.5, 0.2)
    t += beats * beat
  }
}

// Small bright note when a lantern is released.
const PENTATONIC = [659.25, 783.99, 880, 1046.5, 1174.66]
export function pop(vol = 0.16) {
  if (!ctx) return
  const f = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)]
  tone(f, ctx.currentTime, 0.9, vol)
}

// Soft puff when the candle goes out, then a rising sparkle.
export function blow() {
  if (!ctx) return
  const len = Math.floor(ctx.sampleRate * 0.5)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = ctx.createBufferSource()
  src.buffer = buf
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 900
  const g = ctx.createGain()
  g.gain.value = 0.35
  src.connect(lp).connect(g).connect(master)
  src.start()
  const t = ctx.currentTime + 0.35
  ;[1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.09, 1.2, 0.14))
}
