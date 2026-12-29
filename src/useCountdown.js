import { useEffect, useState } from 'react'

// Milliseconds left until the given moment, on the viewer's own clock.
// Add ?preview to the URL to skip the lock while testing.
export function useCountdown(until) {
  const left = () => {
    if (new URLSearchParams(window.location.search).has('preview')) return 0
    return Math.max(0, new Date(until).getTime() - Date.now() || 0)
  }
  const [ms, setMs] = useState(left)

  useEffect(() => {
    const id = setInterval(() => setMs(left()), 500)
    return () => clearInterval(id)
  }, [until])

  return ms
}

export function parts(ms) {
  const s = Math.ceil(ms / 1000)
  return [
    [Math.floor(s / 86400), 'days'],
    [Math.floor(s / 3600) % 24, 'hours'],
    [Math.floor(s / 60) % 60, 'minutes'],
    [s % 60, 'seconds'],
  ]
}
