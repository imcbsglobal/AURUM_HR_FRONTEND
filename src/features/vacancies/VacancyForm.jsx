import { useState } from 'react'
import Icon from '../../components/ui/Icon'
import { EMPTY_VACANCY, VACANCY_OPTIONS } from './config'

const TEMPLATES = [
  { label: 'Responsibilities', text: 'Responsibilities\n- ' },
  { label: 'Requirements', text: 'Requirements\n- ' },
  { label: 'What we offer', text: 'What we offer\n- ' },
]

export default function VacancyForm({ initial, onSubmit, onCancel, busy = false, error = '', compact = false }) {
  const [values, setValues] = useState({ ...EMPTY_VACANCY, ...(initial || {}) })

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
              <select name="specialty" value={values.specialty} onChange={update} required>
                <option value="" disabled>Choose a specialty</option>
                {VACANCY_OPTIONS.SPECIALTIES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </span>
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
              <input name="salary" value={values.salary} onChange={update} placeholder="e.g. ₹6–9 LPA" />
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
            </div>
          </div>
          <textarea
            className="vacancy-editor__input"
            name="description"
            rows="7"
            value={values.description}
            onChange={update}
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
