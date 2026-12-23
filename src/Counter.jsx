import { useEffect, useState } from 'react'

// Calendar-accurate difference between two dates.
function diff(a, b) {
  let y = b.getFullYear() - a.getFullYear()
  let m = b.getMonth() - a.getMonth()
  let d = b.getDate() - a.getDate()
  let h = b.getHours() - a.getHours()
  let mi = b.getMinutes() - a.getMinutes()
  let s = b.getSeconds() - a.getSeconds()
  if (s < 0) { s += 60; mi-- }
  if (mi < 0) { mi += 60; h-- }
  if (h < 0) { h += 24; d-- }
  if (d < 0) { d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); m-- }
  if (m < 0) { m += 12; y-- }
  return { y, m, d, h, mi, s }
}

function compute(since) {
  const a = new Date(since)
  const b = new Date()
  if (isNaN(a) || b < a) return null
  return { total: Math.floor((b - a) / 864e5), ...diff(a, b) }
}

export default function Counter({ since }) {
  const [v, setV] = useState(() => compute(since))

  useEffect(() => {
    const id = setInterval(() => setV(compute(since)), 1000)
    return () => clearInterval(id)
  }, [since])

  const r = v || { total: 0, y: 0, m: 0, d: 0, h: 0, mi: 0, s: 0 }
  const units = [
    [r.y, 'years'], [r.m, 'months'], [r.d, 'days'],
    [r.h, 'hours'], [r.mi, 'minutes'], [r.s, 'seconds'],
  ]

  return (
    <section className="since" aria-labelledby="sinceH">
      <div className="wrap">
        <h2 id="sinceH">Since the day we first talked</h2>
        <div className="days">
          <b>{r.total.toLocaleString()}</b>
          <span>days and counting</span>
        </div>
        <ul className="units">
          {units.map(([n, label]) => (
            <li key={label}>
              <strong>{n}</strong>
              <small>{label}</small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
