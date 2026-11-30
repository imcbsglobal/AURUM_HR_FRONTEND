import { useEffect, useRef, useState } from 'react'
import Reveal from '../ui/Reveal'

const STATS = [
  { value: 3, suffix: '', label: 'Role workspaces', note: 'Clinic, candidate and AURUM operations' },
  { value: 6, suffix: '', label: 'Dental specialties', note: 'From general dentistry to implantology' },
  { value: 30, suffix: ' days', label: 'Vacancy visibility', note: 'Every listing is reviewed and dated' },
  { value: 100, suffix: '%', label: 'Dental-only', note: 'No general hiring noise' },
]

function useInView() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return [ref, seen]
}

function Stat({ value, suffix, label, note, run }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!run) return
    let frame = 0
    const duration = 1100
    const start = performance.now()

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(value * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [run, value])

  return (
    <div className="stat">
      <div className="stat__value">
        {display}
        <span>{suffix}</span>
      </div>
      <div className="stat__label">{label}</div>
      <p className="stat__note">{note}</p>
    </div>
  )
}

export default function Stats() {
  const [ref, seen] = useInView()

  return (
    <section className="section section--tight stats" ref={ref}>
      <div className="container">
        <div className="stats__grid">
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 80}>
              <Stat {...stat} run={seen} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
