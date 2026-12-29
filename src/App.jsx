import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import CONFIG from './config'
import Sky from './Sky'
import Counter from './Counter'
import FirstChat from './FirstChat'
import OpenWhen from './OpenWhen'
import Stars from './Stars'
import Quiz from './Quiz'
import { useCountdown, parts } from './useCountdown'
import { ageLine } from './age'
import * as audio from './audio'
import { buzz, setHaptics } from './haptics'

export default function App() {
  const sky = useRef(null)
  const soundRef = useRef(true)
  const [opened, setOpened] = useState(false)
  const [sound, setSound] = useState(true)
  const [out, setOut] = useState(false)
  const left = useCountdown(CONFIG.unlockAt)
  const locked = left > 0
  // Recalculated when the lock lifts, so a page left open at midnight shows the right line.
  const age = useMemo(() => ageLine(CONFIG.birthday), [locked])

  // Keep the page still behind the opening screen.
  useEffect(() => {
    document.body.style.overflow = opened ? '' : 'hidden'
  }, [opened])

  // Called by the sky every time a lantern is released.
  const onRelease = useCallback((quiet) => {
    if (!soundRef.current) return
    audio.pop(quiet ? 0.07 : 0.16)
    if (!quiet) buzz(18)
  }, [])

  // The first tap unlocks sound and vibration, which phones only allow after a tap.
  function open() {
    audio.unlock()
    audio.melody()
    buzz([40, 60, 40, 60, 140])
    setOpened(true)
  }

  function toggleSound() {
    const next = !sound
    setSound(next)
    soundRef.current = next
    audio.unlock()
    audio.setMuted(!next)
    setHaptics(next)
    if (next) buzz(15)
  }

  // Small feedback for the games, and a bigger one when she finishes.
  function chime() {
    if (soundRef.current) audio.pop()
    buzz(20)
  }

  function celebrate() {
    if (soundRef.current) audio.melody()
    buzz([60, 40, 60, 40, 180])
    sky.current?.fireworks()
  }

  function toggleCandle() {
    const next = !out
    setOut(next)
    if (next) {
      if (soundRef.current) audio.blow()
      buzz([70, 40, 70, 40, 240])
      sky.current?.burst(26)
      sky.current?.fireworks()
    }
  }

  return (
    <>
      <Sky ref={sky} wishes={CONFIG.wishes} onRelease={onRelease} />

      <div className={'gate' + (opened ? ' hide' : '')} aria-hidden={opened}>
        <div className="gate-inner">
          <p className="gate-small">A little something for</p>
          <p className="gate-name">{CONFIG.name}</p>
          {locked ? (
            <>
              <ul className="count" aria-label="Time left until your surprise opens">
                {parts(left).map(([n, label]) => (
                  <li key={label}>
                    <strong>{String(n).padStart(2, '0')}</strong>
                    <small>{label}</small>
                  </li>
                ))}
              </ul>
              <p className="hint">Not yet. Come back at midnight.</p>
            </>
          ) : (
            <>
              <button className="wish-btn" type="button" onClick={open} tabIndex={opened ? -1 : 0}>
                Tap to open
              </button>
              <p className="hint">Turn your volume up. There is a surprise with sound.</p>
            </>
          )}
        </div>
      </div>

      {opened && (
        <button
          className="sound-btn"
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          aria-label={sound ? 'Turn sound and vibration off' : 'Turn sound and vibration on'}
        >
          {sound ? 'Sound on' : 'Sound off'}
        </button>
      )}

      <main>
        <header
          className="hero"
          onPointerDown={(e) => {
            if (e.target.closest('button')) return
            sky.current?.tap(e.clientX, e.clientY)
          }}
        >
          <div className="wrap">
            <span className="small">Happy</span>
            <h1>
              Birthday<span className="name">{CONFIG.name}</span>
            </h1>
            {age && <p className="age">{age}</p>}
            <p className="lede">No photos, no filters. Just a small sky I built for you tonight.</p>
            <button className="wish-btn" type="button" onClick={() => sky.current?.launch()}>
              Release a wish
            </button>
            <p className="hint">You can also tap anywhere on the sky.</p>
          </div>
        </header>

        <Counter since={CONFIG.together} />

        <FirstChat />

        <section className="reasons" aria-labelledby="reasonsH">
          <div className="wrap">
            <h2 id="reasonsH">Things I would tell you every day</h2>
            <ol>
              {CONFIG.reasons.map(([title, text], i) => (
                <li key={title}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Stars onFind={chime} onDone={celebrate} />

        <Quiz onRight={chime} onWrong={() => buzz([80, 50, 80])} onDone={celebrate} />

        <section className="letter" aria-labelledby="letterH">
          <div className="wrap">
            <article className="paper">
              <h2 id="letterH">Dear {CONFIG.name},</h2>
              {CONFIG.letter.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <p className="sig">{CONFIG.from}</p>
            </article>
          </div>
        </section>

        <OpenWhen
          onOpen={() => {
            if (soundRef.current) audio.pop()
            buzz(25)
          }}
        />

        <section className="finale" aria-labelledby="finH">
          <div className="wrap">
            <h2 id="finH">One last thing</h2>
            <button
              className={'stage' + (out ? ' out' : '')}
              type="button"
              aria-pressed={out}
              aria-label="Blow out the candle and make a wish"
              onClick={toggleCandle}
            >
              <span className="flame" />
              <span className="wick" />
              <span className="candle" />
              <span className="plate" />
              <span className="smoke" />
            </button>
            <p className="say" aria-live="polite">
              {out
                ? `Wish made. Watch it rise, ${CONFIG.name}. Happy birthday.`
                : 'Tap the flame, close your eyes and make a wish.'}
            </p>
            <p className="foot">Made by hand for {CONFIG.name}. Open it again whenever you like.</p>
          </div>
        </section>
      </main>
    </>
  )
}
