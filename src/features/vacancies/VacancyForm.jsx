import { useEffect, useRef, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { EMPTY_VACANCY, VACANCY_OPTIONS } from './config'

const TEMPLATES = [
  { label: 'Responsibilities', text: 'Responsibilities\n- ' },
  { label: 'Requirements', text: 'Requirements\n- ' },
  { label: 'What we offer', text: 'What we offer\n- ' },
]

const DESCRIPTION_TEMPLATE = 'Responsibilities\n- \n\nRequirements\n- \n\nWhat we offer\n- '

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

function ExpiryDatePicker({ value, onChange }) {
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
  const canGoBack = previousMonth >= currentMonth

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
          <strong>{selected ? selected.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Choose an expiry date'}</strong>
          <small>{selected ? 'Listing closes after this date' : 'Select the last day candidates can apply'}</small>
        </span>
        <span className="date-picker__chevron">⌄</span>
      </button>

      {open && (
        <div className="date-picker__popover" role="dialog" aria-label="Choose expiry date">
          <div className="date-picker__header">
            <div>
              <span>EXPIRY DATE</span>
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
              const isPast = key < dateKey(today)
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
            <span>Pick a date to close this listing</span>
            <button type="button" onClick={() => { onChange(dateKey(today)); setViewDate(today); setOpen(false) }}>Today</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function VacancyForm({ initial, onSubmit, onCancel, busy = false, error = '', compact = false }) {
  const [values, setValues] = useState({
    ...EMPTY_VACANCY,
    ...(initial || {}),
    description: initial?.description ?? DESCRIPTION_TEMPLATE,
  })
  const [specialtyOther, setSpecialtyOther] = useState(
    Boolean(initial?.specialty && (initial.specialty === 'Other' || !VACANCY_OPTIONS.SPECIALTIES.includes(initial.specialty)))
  )
  const [customSpecialty, setCustomSpecialty] = useState(
    initial?.specialty && initial.specialty !== 'Other' && !VACANCY_OPTIONS.SPECIALTIES.includes(initial.specialty) ? initial.specialty : ''
  )
  const salaryOptions = initial?.salary && !VACANCY_OPTIONS.SALARY_RANGES.includes(initial.salary)
    ? [initial.salary, ...VACANCY_OPTIONS.SALARY_RANGES]
    : VACANCY_OPTIONS.SALARY_RANGES

  const update = (event) => {
    const { name, value } = event.target
    setValues((current) => ({
      ...current,
      [name]: name === 'experience_years' ? Number(value || 0) : value,
    }))
  }

  const insertTemplate = (text) => {
    setValues((current) => ({
      ...current,
      description: current.description.trim()
        ? `${current.description.trimEnd()}\n\n${text}`
        : text,
    }))
  }

  const handleDescriptionKeyDown = (event) => {
    if (event.key !== 'Enter') return
    const textarea = event.currentTarget
    const lineStart = textarea.value.lastIndexOf('\n', textarea.selectionStart - 1) + 1
    const currentLine = textarea.value.slice(lineStart, textarea.selectionStart)
    if (!currentLine.trimStart().startsWith('-')) return

    event.preventDefault()
    const before = textarea.value.slice(0, textarea.selectionStart)
    const after = textarea.value.slice(textarea.selectionEnd)
    const nextValue = `${before}\n- ${after}`
    setValues((current) => ({ ...current, description: nextValue }))
    requestAnimationFrame(() => {
      const cursor = before.length + 3
      textarea.selectionStart = cursor
      textarea.selectionEnd = cursor
    })
  }

  const submit = (event) => {
    event.preventDefault()
    onSubmit(values)
  }

  return (
    <form className={`vacancy-form ${compact ? 'vacancy-form--compact' : ''}`} onSubmit={submit} noValidate>
      <div className="vacancy-form__section">
        <div className="vacancy-form__section-head">
          <span className="vacancy-form__step">01</span>
          <div>
            <h4>Role basics</h4>
            <p>Start with the core details candidates will scan first.</p>
          </div>
        </div>
        <div className="vacancy-form__grid">
          <label className="field">
            <span className="field__label">Role title</span>
            <span className="field__control">
              <input name="title" value={values.title} onChange={update} placeholder="e.g. Orthodontist" required />
            </span>
          </label>

          <label className="field">
            <span className="field__label">Specialty</span>
            <span className="field__control">
              <select
                name="specialty"
                value={specialtyOther ? '__other__' : values.specialty}
                onChange={(event) => {
                  const next = event.target.value
                  const isOther = next === '__other__'
                  setSpecialtyOther(isOther)
                  if (!isOther) {
                    setCustomSpecialty('')
                    setValues((current) => ({ ...current, specialty: next }))
                  } else {
                    setValues((current) => ({ ...current, specialty: customSpecialty }))
                  }
                }}
                required
              >
                <option value="" disabled>Choose a specialty</option>
                {VACANCY_OPTIONS.SPECIALTIES.filter((item) => item !== 'Other').map((item) => <option key={item} value={item}>{item}</option>)}
                <option value="__other__">Other</option>
              </select>
            </span>
            {specialtyOther && (
              <span className="field__control field__control--custom-specialty">
                <input
                  name="custom_specialty"
                  value={customSpecialty}
                  onChange={(event) => {
                    const next = event.target.value
                    setCustomSpecialty(next)
                    setValues((current) => ({ ...current, specialty: next }))
                  }}
                  placeholder="Type the specialty"
                  autoFocus
                  required
                />
              </span>
            )}
          </label>

          <label className="field">
            <span className="field__label">City</span>
            <span className="field__control">
              <input name="city" value={values.city} onChange={update} placeholder="e.g. Kochi" required />
            </span>
          </label>

          <label className="field">
            <span className="field__label">Employment type</span>
            <span className="field__control">
              <select name="employment_type" value={values.employment_type} onChange={update}>
                {VACANCY_OPTIONS.EMPLOYMENT_TYPES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </span>
          </label>
        </div>
      </div>

      <div className="vacancy-form__section">
        <div className="vacancy-form__section-head">
          <span className="vacancy-form__step">02</span>
          <div>
            <h4>Expectations &amp; package</h4>
            <p>Set the experience bar and salary indication.</p>
          </div>
        </div>
        <div className="vacancy-form__grid">
          <label className="field">
            <span className="field__label">Minimum experience</span>
            <span className="field__control">
              <input
                name="experience_years"
                type="number"
                min="0"
                max="50"
                value={values.experience_years}
                onChange={update}
              />
            </span>
          </label>

          <label className="field">
            <span className="field__label">Salary range</span>
            <span className="field__control">
              <select name="salary" value={values.salary} onChange={update}>
                <option value="">Choose a salary range</option>
                {salaryOptions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </span>
          </label>
        </div>
      </div>

      <div className="vacancy-form__section">
        <div className="vacancy-form__section-head">
          <span className="vacancy-form__step">03</span>
          <div>
            <h4>Description</h4>
            <p>Give candidates a clear picture of the role and your clinic.</p>
          </div>
        </div>
        <div className="vacancy-editor">
          <div className="vacancy-editor__bar">
            <span className="vacancy-editor__title">
              <Icon name="file" size={15} /> Listing copy
            </span>
            <div className="vacancy-editor__inserts">
              {TEMPLATES.map((item) => (
                <button key={item.label} type="button" onClick={() => insertTemplate(item.text)}>
                  + {item.label}
                </button>
              ))}
              <button type="button" className="vacancy-editor__clear" onClick={() => setValues((current) => ({ ...current, description: '' }))}>
                Clear
              </button>
            </div>
          </div>
          <textarea
            className="vacancy-editor__input"
            name="description"
            rows="7"
            value={values.description}
            onChange={update}
            onKeyDown={handleDescriptionKeyDown}
            placeholder={'About the role\n- What you will do day to day\n- Who you will work with\n\nRequirements\n- Qualification and experience'}
          />
          <div className="vacancy-editor__foot">
            <span>Use line breaks and “- ” for bullets. Keep it specific and concise.</span>
            <span>{values.description.length} chars</span>
          </div>
        </div>
      </div>

      <div className="vacancy-form__section">
        <div className="vacancy-form__section-head">
          <span className="vacancy-form__step">04</span>
          <div>
            <h4>Visibility</h4>
            <p>Choose when this role should appear to candidates.</p>
          </div>
        </div>
        <label className="field vacancy-expiry-field">
          <span className="field__label">Expiry date</span>
          <ExpiryDatePicker value={values.expiry_date || ''} onChange={(expiry_date) => setValues((current) => ({ ...current, expiry_date }))} />
          <small className="vacancy-expiry-help">The listing will automatically close after this date.</small>
        </label>
        <div className="vacancy-status-picker" role="group" aria-label="Vacancy status">
          {VACANCY_OPTIONS.VACANCY_STATUSES.map((item) => (
            <button
              key={item}
              type="button"
              className={`vacancy-status-picker__option ${values.status === item ? 'is-active' : ''}`}
              onClick={() => setValues((current) => ({ ...current, status: item }))}
            >
              <span className={`vacancy-badge vacancy-badge--${item.toLowerCase()}`}>{item}</span>
              <small>
                {item === 'Draft' && 'Only you can see it'}
                {item === 'Published' && 'Visible to candidates'}
                {item === 'Closed' && 'No longer accepting'}
              </small>
            </button>
          ))}
        </div>
      </div>

      {error && <p className="auth__error" role="alert">{error}</p>}

      <div className="vacancy-form__actions">
        <button type="submit" className="btn btn--brand btn--sm" disabled={busy}>
          {busy ? 'Saving…' : initial ? 'Save changes' : 'Create vacancy'}
          <Icon name="arrow" size={15} />
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
