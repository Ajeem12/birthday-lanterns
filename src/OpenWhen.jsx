import { useState } from 'react'
import CONFIG from './config'

export default function OpenWhen({ onOpen }) {
  const [active, setActive] = useState(null)

  return (
    <section className="openwhen" aria-labelledby="owH">
      <div className="wrap">
        <h2 id="owH">Open when...</h2>
        <p className="hint">Keep these for later. Tap one when you need it.</p>
        <ul>
          {CONFIG.openWhen.map(([title, text], i) => (
            <li key={title}>
              <button
                type="button"
                className={active === i ? 'env on' : 'env'}
                aria-expanded={active === i}
                onClick={() => {
                  if (active !== i) onOpen?.()
                  setActive(active === i ? null : i)
                }}
              >
                <span className="t">{title}</span>
                {active === i && <span className="msg">{text}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
