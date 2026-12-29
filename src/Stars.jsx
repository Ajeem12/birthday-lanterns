import { useState } from 'react'
import CONFIG from './config'

export default function Stars({ onFind, onDone }) {
  const [found, setFound] = useState([])
  const [current, setCurrent] = useState(null)
  const total = CONFIG.stars.length

  function pick(i) {
    setCurrent(i)
    if (found.includes(i)) return
    const next = [...found, i]
    setFound(next)
    if (next.length === total) onDone?.()
    else onFind?.()
  }

  return (
    <section className="stars" aria-labelledby="starsH">
      <div className="wrap">
        <h2 id="starsH">{total} stars for {total} years</h2>
        <p className="hint">Each star hides one thing I love about you. Find them all.</p>
        <div className="star-grid">
          {CONFIG.stars.map((text, i) => (
            <button
              key={text}
              type="button"
              className={'star' + (found.includes(i) ? ' lit' : '') + (current === i ? ' now' : '')}
              aria-label={'Star ' + (i + 1)}
              onClick={() => pick(i)}
            >
              ★
            </button>
          ))}
        </div>
        <p className="star-text" aria-live="polite">
          {current === null ? 'Tap a star.' : CONFIG.stars[current]}
        </p>
        <p className="hint">{found.length} of {total} found</p>
        {found.length === total && <p className="win">{CONFIG.starsDone}</p>}
      </div>
    </section>
  )
}
