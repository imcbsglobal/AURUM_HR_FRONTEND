import { useEffect, useState } from 'react'
import Icon from '../ui/Icon'

const QUESTIONS = [
  {
    question: 'What is AURUM HR?',
    answer: 'AURUM HR is Kerala’s dental-only hiring network. It connects verified clinics with dental professionals in one focused workspace.',
  },
  {
    question: 'Who can use the platform?',
    answer: 'Dental clinics can publish and manage vacancies, while BDS, MDS and dental-specialist candidates can build a profile and apply for suitable roles.',
  },
  {
    question: 'Are clinics and jobs verified?',
    answer: 'Yes. AURUM reviews clinic details and moderates listings before they become visible to candidates.',
  },
  {
    question: 'How do I get started?',
    answer: 'Choose “Get started”, create a clinic or candidate account, then complete the details requested in your workspace.',
  },
]

export default function LandingChat() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const ask = (item) => {
    setSelected(item)
  }

  return (
    <aside className="landing-chat" aria-label="AURUM site guide">
      {open && (
        <section id="aurum-site-guide" className="landing-chat__panel" role="dialog" aria-modal="false" aria-label="Ask AURUM">
          <header className="landing-chat__header">
            <span className="landing-chat__avatar"><Icon name="spark" size={16} /></span>
            <div>
              <strong>AURUM guide</strong>
              <span className="landing-chat__status">Online to help</span>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close AURUM guide">
              <Icon name="close" size={16} />
            </button>
          </header>

          <div className="landing-chat__messages" aria-live="polite">
            <p className="landing-chat__message landing-chat__message--assistant">
              Hi! Choose a question to learn about AURUM HR.
            </p>
            {selected && (
              <div className="landing-chat__answer" key={selected.question}>
                <p className="landing-chat__message landing-chat__message--visitor">{selected.question}</p>
                <p className="landing-chat__message landing-chat__message--assistant">{selected.answer}</p>
              </div>
            )}
          </div>

          <div className="landing-chat__questions" aria-label="Common questions">
            {QUESTIONS.map((item) => (
              <button
                key={item.question}
                type="button"
                className={selected?.question === item.question ? 'is-selected' : ''}
                onClick={() => ask(item)}
              >
                {item.question}
              </button>
            ))}
          </div>
        </section>
      )}

      <button
        type="button"
        className="landing-chat__launcher"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="aurum-site-guide"
      >
        <Icon name={open ? 'close' : 'message-square'} size={19} />
        <span>{open ? 'Close' : 'Ask AURUM'}</span>
      </button>
    </aside>
  )
}
