import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const dateKey = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseDateKey = (value) => {
  if (!value) return null
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const monthLabel = (date) => date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

export default function DatePicker({
  value,
  onChange,
  placeholder = 'Choose a date',
  hint = '',
  eyebrow = 'DATE',
  footerText = 'Pick a date',
  allowPast = false,
}) {
  const today = new Date()
  const selected = parseDateKey(value)
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => selected || today)
  const pickerRef = useRef(null)

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!pickerRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [])

  const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1)
  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate()
  const cells = Array.from({ length: Math.ceil((firstDay.getDay() + daysInMonth) / 7) * 7 }, (_, index) => {
    const dayNumber = index - firstDay.getDay() + 1
    return dayNumber > 0 && dayNumber <= daysInMonth
      ? new Date(viewDate.getFullYear(), viewDate.getMonth(), dayNumber)
      : null
  })
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const previousMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1)
  const canGoBack = allowPast || previousMonth >= currentMonth

  return (
    <div className="date-picker" ref={pickerRef}>
      <button
        type="button"
        className={`date-picker__trigger ${value ? 'has-value' : ''}`}
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="date-picker__icon"><Icon name="calendar" size={17} /></span>
        <span>
          <strong>{selected ? selected.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : placeholder}</strong>
          <small>{selected ? hint : hint || footerText}</small>
        </span>
        <span className="date-picker__chevron">⌄</span>
      </button>

      {open && (
        <div className="date-picker__popover" role="dialog" aria-label={eyebrow}>
          <div className="date-picker__header">
            <div>
              <span>{eyebrow}</span>
              <strong>{monthLabel(viewDate)}</strong>
            </div>
            <div className="date-picker__month-actions">
              <button type="button" onClick={() => canGoBack && setViewDate(previousMonth)} disabled={!canGoBack} aria-label="Previous month">‹</button>
              <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} aria-label="Next month">›</button>
            </div>
          </div>
          <div className="date-picker__weekdays">
            {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="date-picker__days">
            {cells.map((day, index) => {
              if (!day) return <span className="date-picker__empty" key={`empty-${index}`} />
              const key = dateKey(day)
              const isPast = !allowPast && key < dateKey(today)
              const isSelected = key === value
              const isToday = key === dateKey(today)
              return (
                <button
                  type="button"
                  key={key}
                  className={`${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`}
                  disabled={isPast}
                  onClick={() => {
                    onChange(key)
                    setOpen(false)
                  }}
                >
                  {day.getDate()}
                </button>
              )
            })}
          </div>
          <div className="date-picker__footer">
            <span>{footerText}</span>
            <button
              type="button"
              onClick={() => {
                onChange(dateKey(today))
                setViewDate(today)
                setOpen(false)
              }}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
