import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const rnd = (a, b) => a + Math.random() * (b - a)
const reduced =
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Full-screen canvas: twinkling stars and rising paper lanterns.
// The parent controls it through a ref: tap(x, y), launch(), burst(n, onEach).
const Sky = forwardRef(function Sky({ wishes, onRelease }, ref) {
  const canvasRef = useRef(null)
  const api = useRef({})

  useImperativeHandle(ref, () => ({
    tap: (x, y) => api.current.tap?.(x, y),
    launch: () => api.current.launch?.(),
    burst: (n) => api.current.burst?.(n),
    fireworks: () => api.current.fireworks?.(),
  }))

  useEffect(() => {
    const cv = canvasRef.current
    const cx = cv.getContext('2d')
    let W = 0
    let H = 0
    let stars = []
    let lanterns = []
    let sparks = []
    let wishIdx = 0
    let raf = 0
    let last = 0
    let clock = 0
    const timers = []

    const nextWish = () => wishes[wishIdx++ % wishes.length]

    function makeLantern(o = {}) {
      return {
        x: rnd(0, W), y: rnd(0, H), w: rnd(22, 42), vy: rnd(12, 28), p: rnd(0, 6.28),
        sw: rnd(8, 24), hue: Math.random() < 0.7 ? rnd(20, 40) : rnd(338, 352),
        once: false, text: '', age: 0, ...o,
      }
    }

    function seed() {
      lanterns = Array.from({ length: Math.max(10, Math.round(W / 70)) }, () => makeLantern())
    }

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth
      H = window.innerHeight
      cv.width = W * dpr
      cv.height = H * dpr
      cx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = Array.from({ length: Math.round((W * H) / 9000) }, () => ({
        x: rnd(0, W), y: rnd(0, H), r: rnd(0.4, 1.4), p: rnd(0, 6.28), s: rnd(0.6, 1.8),
      }))
      if (!lanterns.length) seed()
      if (reduced) draw(0)
    }

    function release(x, y, text, quiet) {
      lanterns.push(
        makeLantern({
          x, y: reduced ? Math.min(y, H * 0.8) : y, w: rnd(30, 50), vy: rnd(40, 70),
          sw: rnd(6, 14), hue: rnd(18, 42), once: true, text,
        })
      )
      onRelease?.(quiet)
      if (reduced) draw(0)
    }

    api.current.tap = (x, y) => release(x, y, nextWish(), false)
    api.current.launch = () =>
      release(rnd(W * 0.15, W * 0.85), reduced ? rnd(H * 0.2, H * 0.8) : H + 40, nextWish(), false)
    api.current.burst = (n) => {
      for (let i = 0; i < n; i++) {
        timers.push(
          setTimeout(
            () => release(rnd(30, W - 30), reduced ? rnd(H * 0.2, H * 0.8) : H + 40, nextWish(), i % 4 !== 0),
            i * 110
          )
        )
      }
    }

    // A heart made of sparks.
    function heart(x, y, hue) {
      const k = Math.min(W, H) / 110
      for (let i = 0; i < 70; i++) {
        const a = (i / 70) * 6.283
        const hx = 16 * Math.sin(a) ** 3
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
        sparks.push({ x, y, vx: hx * k, vy: hy * k, hue, life: 2.2 })
      }
    }

    api.current.fireworks = () => {
      if (reduced) return
      const shots = [[0.5, 0.32, 345], [0.22, 0.22, 35], [0.78, 0.24, 20], [0.35, 0.55, 320], [0.68, 0.5, 45]]
      shots.forEach(([fx, fy, hue], i) =>
        timers.push(setTimeout(() => heart(W * fx, H * fy, hue), i * 550))
      )
    }

    function drawLantern(l, t) {
      const w = l.w
      const h = w * 1.25
      const x = l.x + (reduced ? 0 : Math.sin(t * 0.6 + l.p) * l.sw)
      const y = l.y
      const fl = 0.85 + 0.15 * Math.sin(t * 7 + l.p * 3)
      const g = cx.createRadialGradient(x, y, 0, x, y, w * 2.6)
      g.addColorStop(0, `hsla(${l.hue},100%,60%,${0.3 * fl})`)
      g.addColorStop(1, `hsla(${l.hue},100%,60%,0)`)
      cx.fillStyle = g
      cx.beginPath()
      cx.arc(x, y, w * 2.6, 0, 6.283)
      cx.fill()
      cx.beginPath()
      cx.moveTo(x - w * 0.36, y + h / 2)
      cx.lineTo(x - w / 2, y - h * 0.22)
      cx.quadraticCurveTo(x - w / 2, y - h / 2, x, y - h / 2)
      cx.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h * 0.22)
      cx.lineTo(x + w * 0.36, y + h / 2)
      cx.closePath()
      const b = cx.createLinearGradient(0, y - h / 2, 0, y + h / 2)
      b.addColorStop(0, `hsla(${l.hue},95%,58%,.92)`)
      b.addColorStop(1, `hsla(${l.hue + 8},100%,70%,.95)`)
      cx.fillStyle = b
      cx.fill()
      const f = cx.createRadialGradient(x, y + h * 0.28, 0, x, y + h * 0.28, w * 0.5)
      f.addColorStop(0, `rgba(255,250,215,${0.95 * fl})`)
      f.addColorStop(1, 'rgba(255,200,100,0)')
      cx.fillStyle = f
      cx.beginPath()
      cx.arc(x, y + h * 0.28, w * 0.5, 0, 6.283)
      cx.fill()
      cx.strokeStyle = 'rgba(60,25,20,.35)'
      cx.lineWidth = 1
      cx.beginPath()
      cx.moveTo(x - w * 0.3, y + h / 2)
      cx.lineTo(x + w * 0.3, y + h / 2)
      cx.stroke()
      if (l.text) {
        const a = Math.min(1, l.age / 1.2) * Math.min(1, Math.max(0, (y + 40) / (H * 0.3)))
        cx.font = 'italic 18px "Instrument Serif", Georgia, serif'
        cx.textAlign = 'center'
        cx.fillStyle = `rgba(244,234,217,${0.9 * (reduced ? 1 : a)})`
        cx.fillText(l.text, x, y + h / 2 + 24)
      }
    }

    function draw(t) {
      cx.clearRect(0, 0, W, H)
      for (const s of stars) {
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.s + s.p))
        cx.fillStyle = `rgba(244,234,217,${a * 0.8})`
        cx.beginPath()
        cx.arc(s.x, s.y, s.r, 0, 6.283)
        cx.fill()
      }
      for (const l of lanterns) drawLantern(l, t)
      for (const p of sparks) {
        cx.fillStyle = `hsla(${p.hue},100%,68%,${Math.min(1, p.life)})`
        cx.beginPath()
        cx.arc(p.x, p.y, 2.2, 0, 6.283)
        cx.fill()
      }
    }

    function frame(ts) {
      const dt = Math.min(0.05, (ts - last) / 1000 || 0)
      last = ts
      clock += dt
      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i]
        l.y -= l.vy * dt
        l.age += dt
        if (l.y < -l.w * 2 - 30) {
          if (l.once) lanterns.splice(i, 1)
          else {
            l.y = H + l.w * 2
            l.x = rnd(0, W)
          }
        }
      }
      // Sparks fly out fast, slow down, then drift down as they fade.
      const drag = Math.exp(-2 * dt)
      for (const p of sparks) {
        p.x += p.vx * 2 * dt
        p.y += p.vy * 2 * dt + (2.2 - p.life) * 14 * dt
        p.vx *= drag
        p.vy *= drag
        p.life -= dt
      }
      sparks = sparks.filter((p) => p.life > 0)
      draw(clock)
      raf = requestAnimationFrame(frame)
    }

    size()
    window.addEventListener('resize', size)
    if (reduced) draw(0)
    else raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      window.removeEventListener('resize', size)
    }
  }, [wishes, onRelease])

  return <canvas id="sky" ref={canvasRef} aria-hidden="true" />
})

export default Sky
