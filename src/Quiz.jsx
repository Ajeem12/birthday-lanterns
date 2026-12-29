import { useState } from 'react'
import CONFIG from './config'

export default function Quiz({ onRight, onWrong, onDone }) {
  const [step, setStep] = useState(0)
  const [wrong, setWrong] = useState([])
  const item = CONFIG.quiz[step]

  function choose(i) {
    if (item.answer !== -1 && i !== item.answer) {
      setWrong([...wrong, i])
      onWrong?.()
      return
    }
    setWrong([])
    setStep(step + 1)
    if (step + 1 === CONFIG.quiz.length) onDone?.()
    else onRight?.()
  }

  return (
    <section className="quiz" aria-labelledby="quizH">
      <div className="wrap">
        <h2 id="quizH">Our little quiz</h2>
        {item ? (
          <>
            <p className="hint">Question {step + 1} of {CONFIG.quiz.length}</p>
            <p className="q">{item.q}</p>
            <div className="opts">
              {item.options.map((o, i) => (
                <button
                  key={step + o}
                  type="button"
                  className={wrong.includes(i) ? 'opt no' : 'opt'}
                  disabled={wrong.includes(i)}
                  onClick={() => choose(i)}
                >
                  {o}
                </button>
              ))}
            </div>
            <p className="hint" aria-live="polite">
              {wrong.length ? 'Hmm, not that one. Try again.' : ''}
            </p>
          </>
        ) : (
          <p className="win">{CONFIG.quizReward}</p>
        )}
      </div>
    </section>
  )
}
