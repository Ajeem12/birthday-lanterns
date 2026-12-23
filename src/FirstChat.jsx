import CONFIG from './config'

// Your first message to her, shown as chat bubbles. Edit the lines in src/config.js.
export default function FirstChat() {
  const d = new Date(CONFIG.together)
  const when = isNaN(d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })

  return (
    <section className="chat" aria-labelledby="chatH">
      <div className="wrap">
        <h2 id="chatH">The first thing I ever said to you</h2>
        <p className="when">{when} &middot; our first chat</p>
        <ul className="bubbles">
          {CONFIG.firstChat.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="after">{CONFIG.firstChatAfter}</p>
      </div>
    </section>
  )
}
