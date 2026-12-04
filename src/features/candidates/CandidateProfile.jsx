import { useEffect, useRef, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { API_BASE_URL, profileApi } from '../../api'
import { CITIES, SPECIALTIES } from '../auth/config'
import { useToast } from '../../components/ui/Toast'

const FIELD_KEYS = [
  'full_name', 'phone', 'specialty', 'experience_years',
  'education', 'skills', 'location', 'summary',
]

const FIELD_LABELS = {
  full_name: 'Full name', phone: 'Mobile number', specialty: 'Specialty',
  experience_years: 'Experience',
  education: 'Education', skills: 'Skills', location: 'City', summary: 'Short summary',
}

const STEPS = [
  { key: 'resume', label: 'Upload CV', icon: 'file' },
  { key: 'details', label: 'Your details', icon: 'badge' },
  { key: 'confirm', label: 'Review & save', icon: 'check' },
]

function exactOption(options, value) {
  if (!value) return ''
  const found = options.find((option) => option.toLowerCase() === String(value).trim().toLowerCase())
  return found || (options.includes(value) ? value : '')
}

function normalizeForm(values) {
  return {
    ...values,
    specialty: exactOption(SPECIALTIES, values.specialty) || values.specialty || '',
    location: exactOption(CITIES, values.location) || values.location || '',
  }
}

function fromProfile(profile) {
  return normalizeForm(FIELD_KEYS.reduce((values, key) => {
    values[key] = profile?.[key] ?? ''
    return values
  }, {}))
}

function formatUploaded(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function cvHref(url, token = '') {
  if (!url) return ''
  const href = /^https?:\/\//i.test(url) ? url : `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`
  return token && href.includes('/resume/') && !href.includes('access_token=')
    ? `${href}${href.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(token)}`
    : href
}

export default function CandidateProfile({ token, name, onProfileChange }) {
  const { pushToast } = useToast()
  const fileRef = useRef(null)
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(null)
  const [step, setStep] = useState('resume')
  const [autoFields, setAutoFields] = useState([])
  const [specialtyOther, setSpecialtyOther] = useState(false)
  const [review, setReview] = useState('')
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    profileApi
      .getCandidate(token)
      .then((data) => {
        if (!active) return
        const suggestions = data.resume_suggestions || {}
        const values = normalizeForm({ ...fromProfile(data), ...suggestions })
        setProfile(data)
        if (typeof onProfileChange === 'function') onProfileChange(data)
        setForm(values)
        setAutoFields(data.details_confirmed ? [] : Object.keys(suggestions))
        setReview(data.details_confirmed ? 'yes' : '')
        setEditing(!data.details_confirmed)
        setStep(data.details_confirmed
          ? 'done'
          : (data.resume_name || Object.keys(suggestions).length ? 'details' : 'resume'))
        if (!data.details_confirmed && Object.keys(suggestions).length) {
          setNotice('Details pulled from your resume. Check them, fix anything wrong, then save.')
        }
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [token])

  const update = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }))
    setError('')
  }

  const applyParsed = (data) => {
    const found = data.found || []
    const missing = FIELD_KEYS.filter((key) => !found.includes(key))
    setProfile(data.profile)
    if (typeof onProfileChange === 'function') onProfileChange(data.profile)
    setForm(normalizeForm({ ...fromProfile(data.profile), ...data.suggestions }))
    setAutoFields(found)
    setReview('')
    setEditing(true)
    setStep('details')
    setNotice(found.length
      ? `Found ${found.map((key) => FIELD_LABELS[key]).filter(Boolean).join(', ')}.`
        + (missing.length ? ` Not found: ${missing.map((key) => FIELD_LABELS[key]).join(', ')} — type those below.` : ' Check them below, fix anything wrong, then save.')
      : 'We could not pull details from this file. Type them below, then save.')
  }

  const uploadFile = async (file) => {
    if (!file) return

    setBusy(true)
    setError('')
    setNotice('')
    try {
      applyParsed(await profileApi.uploadResume(token, file))
      pushToast('CV uploaded and details extracted.', 'success')
    } catch (err) {
      const message = err.message || 'Could not upload the CV.'
      setError(message)
      pushToast(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const upload = async (event) => {
    const file = event.target.files?.[0]
    await uploadFile(file)
    event.target.value = ''
  }

  const drop = async (event) => {
    event.preventDefault()
    setDragging(false)
    await uploadFile(event.dataTransfer?.files?.[0])
  }

  const recheck = async () => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      applyParsed(await profileApi.recheckResume(token))
      pushToast('CV rechecked and profile details refreshed.', 'info')
    } catch (err) {
      const message = err.message || 'Could not recheck the CV.'
      setError(message)
      pushToast(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    if (review !== 'yes') {
      const message = 'Check the details and confirm they are correct before saving.'
      setError(message)
      pushToast(message, 'warning')
      return
    }

    setBusy(true)
    setError('')
    try {
      const payload = {
        ...form,
        experience_years: Number(form.experience_years) || 0,
        details_confirmed: true,
      }
      const data = await profileApi.saveCandidate(token, payload)
      setProfile(data)
      if (typeof onProfileChange === 'function') onProfileChange(data)
      setForm(fromProfile(data))
      setAutoFields([])
      setEditing(false)
      setReview('yes')
      setNotice('Profile saved. You can edit it any time.')
      setStep('done')
      pushToast('Profile saved successfully.', 'success')
    } catch (err) {
      const message = err.message || 'Could not save the profile.'
      setError(message)
      pushToast(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const startEdit = () => {
    setEditing(true)
    setReview('')
    setNotice('')
    setError('')
    setStep('details')
  }

  const cancel = () => {
    setForm(fromProfile(profile))
    setAutoFields([])
    setSpecialtyOther(false)
    setReview(profile?.details_confirmed ? 'yes' : '')
    setEditing(Boolean(profile?.details_confirmed))
    setError('')
    setStep(profile?.details_confirmed ? 'done' : 'resume')
  }

  const hasResume = Boolean(profile?.resume_name)
  const cvLink = cvHref(profile?.resume_url, token)
  const hasAnyDetails = FIELD_KEYS.some((key) => Boolean(form?.[key]))
  const filledCount = FIELD_KEYS.filter((key) => Boolean(form?.[key])).length
  const canReview = hasResume || hasAnyDetails || Boolean(Object.keys(profile?.resume_suggestions || {}).length)
  const stepIndex = STEPS.findIndex((item) => item.key === step)
  const specialtyChoice = exactOption(SPECIALTIES, form?.specialty)
    || ((specialtyOther || form?.specialty) ? 'Other' : '')
  const customSpecialty = specialtyChoice === 'Other'
  const specialtyAuto = autoFields.includes('specialty') && editing

  const startManual = () => {
    setError('')
    setEditing(true)
    setNotice('Enter your details below, then confirm and save.')
    setStep('details')
  }

  const goTo = (key) => {
    if (key === 'details' && !canReview) return
    if (key === 'confirm' && !hasAnyDetails) return
    setError('')
    if (key === 'details') {
      setEditing(true)
      setReview('')
    }
    setStep(key)
  }

  const field = (key, label, options = {}) => {
    const common = {
      id: `profile-${key}`,
      value: form?.[key] ?? '',
      onChange: update(key),
      disabled: !editing || busy,
    }
    const auto = autoFields.includes(key) && editing

    return (
      <div className={`cp-field${auto ? ' is-auto' : ''}`} key={key}>
        <label htmlFor={common.id}>
          {label}
          {auto && <span className="cp-tag">From CV</span>}
        </label>
        {options.choices ? (
          <select {...common}>
            <option value="">Select</option>
            {options.choices.map((choice) => (
              <option key={choice} value={choice}>{choice}</option>
            ))}
          </select>
        ) : options.multiline ? (
          <textarea {...common} rows={options.rows || 2} placeholder={options.placeholder || ''} />
        ) : (
          <input
            {...common}
            type={options.type || 'text'}
            min={options.min}
            max={options.max}
            list={key === 'location' ? 'profile-cities' : undefined}
            placeholder={options.placeholder || ''}
          />
        )}
      </div>
    )
  }

  return (
    <section className="profile-build cp">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        onChange={upload}
        hidden
      />

      <header className="cp-head">
        <div>
          <h2>Profile setup</h2>
          <p>Upload your CV, check the details, then save. You can edit any time.</p>
        </div>
        <div className="cp-status">
          <span className={`cp-pill${hasResume ? ' is-on' : ''}`}>
            <Icon name="file" size={12} />{hasResume ? 'CV added' : 'No CV'}
          </span>
          <span className="cp-pill"><Icon name="badge" size={12} />{filledCount}/{FIELD_KEYS.length} details</span>
        </div>
      </header>

      <nav className="cp-steps" role="tablist" aria-label="Profile setup steps">
        {STEPS.map((item, index) => {
          const disabled = (item.key === 'details' && !canReview)
            || (item.key === 'confirm' && !hasAnyDetails)
          const done = step === 'done' || index < stepIndex
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={step === item.key}
              className={`cp-step${step === item.key ? ' is-active' : ''}${done ? ' is-done' : ''}`}
              disabled={disabled}
              onClick={() => goTo(item.key)}
            >
              <span className="cp-step__n">{done ? <Icon name="check" size={12} /> : index + 1}</span>
              <span className="cp-step__label"><Icon name={item.icon} size={13} />{item.label}</span>
            </button>
          )
        })}
      </nav>

      {notice && <p className="cp-note" role="status"><Icon name="check" size={14} />{notice}</p>}
      {error && <p className="cp-note cp-note--error" role="alert"><Icon name="shield" size={14} />{error}</p>}

      {step === 'resume' && (
        <div className="cp-card" role="tabpanel">
          <div
            className={`cp-upload${dragging ? ' is-dragging' : ''}`}
            onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={drop}
          >
            <span className="cp-upload__icon"><Icon name="file" size={18} /></span>
            <div className="cp-upload__copy">
              <strong>{hasResume ? 'CV uploaded' : 'Drop your CV here'}</strong>
              <p>
                {hasResume
                  ? `${profile.resume_name}${profile.resume_uploaded_at ? ` · uploaded ${formatUploaded(profile.resume_uploaded_at)}` : ''}`
                  : 'PDF, DOCX or TXT · up to 5 MB'}
              </p>
            </div>
            <div className="cp-inline-actions">
              {hasResume && (
                <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={recheck}>
                  Re-check
                </button>
              )}
              <button
                type="button"
                className="btn btn--brand btn--sm"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
              >
                {busy ? 'Reading…' : hasResume ? 'Replace CV' : 'Choose CV'}
              </button>
            </div>
          </div>
          <div className="cp-foot">
            <span className="cp-hint">We read your CV to fill in the details. You can change anything.</span>
            <div className="cp-inline-actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={startManual}>
                Enter manually
              </button>
              <button type="button" className="btn btn--brand btn--sm" disabled={!canReview} onClick={() => goTo('details')}>
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'details' && form && (
        <div className="cp-card" role="tabpanel">
          <datalist id="profile-cities">
            {CITIES.map((city) => <option key={city} value={city} />)}
          </datalist>

          <div className="cp-block">
            <h3>Contact</h3>
            <div className="cp-grid">
              {field('full_name', 'Full name')}
              <div className="cp-field">
                <label htmlFor="profile-email">Sign-in email</label>
                <input id="profile-email" value={profile?.email || ''} disabled />
              </div>
              {field('phone', 'Mobile number', { placeholder: '+91 98xxx xxxxx' })}
              {field('location', 'City', { placeholder: 'e.g. Kochi' })}
            </div>
          </div>

          <div className="cp-block">
            <h3>Practice</h3>
            <div className="cp-grid">
              <div className={`cp-field${specialtyAuto ? ' is-auto' : ''}`}>
                <label htmlFor="profile-specialty">
                  Specialty
                  {specialtyAuto && <span className="cp-tag">From CV</span>}
                </label>
                <select
                  id="profile-specialty"
                  value={specialtyChoice}
                  disabled={!editing || busy}
                  onChange={(event) => {
                    const value = event.target.value
                    setSpecialtyOther(value === 'Other')
                    setForm((prev) => ({ ...prev, specialty: value === 'Other' ? '' : value }))
                    setError('')
                  }}
                >
                  <option value="">Select</option>
                  {SPECIALTIES.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
                {customSpecialty && (
                  <input
                    id="profile-specialty-custom"
                    className="cp-sub-input"
                    value={form?.specialty || ''}
                    onChange={update('specialty')}
                    disabled={!editing || busy}
                    maxLength={80}
                    placeholder="Type your specialty"
                  />
                )}
              </div>
              {field('experience_years', 'Experience (yrs)', { type: 'number', min: 0, max: 50 })}
              {field('education', 'Education', { multiline: true, rows: 2 })}
              {field('skills', 'Skills', { multiline: true, rows: 2, placeholder: 'Separate with commas' })}
            </div>
          </div>

          <div className="cp-block">
            <h3>About</h3>
            <div className="cp-grid">
              {field('summary', 'Short summary', { multiline: true, rows: 2, placeholder: 'A short line about your experience' })}
            </div>
          </div>

          <div className="cp-foot">
            <span className="cp-hint">“From CV” means we filled it for you — change it if it is not right.</span>
            <div className="cp-inline-actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={cancel} disabled={busy}>
                Cancel
              </button>
              <button type="button" className="btn btn--brand btn--sm" disabled={!hasAnyDetails} onClick={() => goTo('confirm')}>
                Review &amp; save
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'confirm' && form && (
        <div className="cp-card" role="tabpanel">
          <div className="cp-block">
            <h3>Review your details</h3>
            <p className="cp-sub">Check everything below before saving.</p>
            <div className="cp-summary">
              {FIELD_KEYS.map((key) => (
                <div className="cp-summary__row" key={key}>
                  <div>
                    <span>{FIELD_LABELS[key]}</span>
                    <strong>{form[key] || '—'}</strong>
                  </div>
                  <button type="button" className="cp-summary__edit" onClick={() => goTo('details')}>
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>

          <label className={`cp-check${review === 'yes' ? ' is-checked' : ''}`}>
            <input
              type="checkbox"
              checked={review === 'yes'}
              onChange={(event) => setReview(event.target.checked ? 'yes' : '')}
            />
            <span>These details are correct</span>
          </label>

          <div className="cp-foot">
            <span className="cp-hint">You can edit your profile any time after saving.</span>
            <div className="cp-inline-actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => goTo('details')} disabled={busy}>
                Back to details
              </button>
              <button type="button" className="btn btn--brand btn--sm" onClick={save} disabled={busy || review !== 'yes'}>
                {busy ? 'Saving…' : 'Save profile'}
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="cp-card cp-done" role="tabpanel">
          <div className="cp-done__top">
            <span className="cp-done__icon"><Icon name="check" size={18} /></span>
            <div>
              <strong>Profile saved</strong>
              <p>Your details are confirmed and ready to share.</p>
            </div>
          </div>
          <div className="cp-facts">
            {[
              profile?.full_name,
              profile?.specialty,
              profile?.location,
              profile?.experience_years === '' || profile?.experience_years === null || profile?.experience_years === undefined
                ? ''
                : `${profile.experience_years} yrs experience`,
            ].filter(Boolean).map((value) => (
              <span key={value}>{value}</span>
            ))}
          </div>
          <div className="cp-done__details" aria-label="Saved candidate details">
            {FIELD_KEYS.map((key) => {
              const value = key === 'experience_years'
                ? (profile?.[key] === '' || profile?.[key] === null || profile?.[key] === undefined
                  ? ''
                  : `${profile[key]} years`)
                : profile?.[key]
              return (
                <div className="cp-done__detail" key={key}>
                  <span>{FIELD_LABELS[key]}</span>
                  <strong>{value || 'Not added yet'}</strong>
                </div>
              )
            })}
          </div>
          <div className="cp-foot">
            <span className="cp-hint">
              {hasResume
                ? `${profile.resume_name}${profile.resume_uploaded_at ? ` · ${formatUploaded(profile.resume_uploaded_at)}` : ''}`
                : 'No CV uploaded yet.'}
            </span>
            <div className="cp-inline-actions">
              {hasResume && (
                <>
                  <a className="btn btn--ghost btn--sm" href={cvLink}>Open CV</a>
                  <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={recheck}>Re-check</button>
                  <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => fileRef.current?.click()}>Replace CV</button>
                </>
              )}
              <button type="button" className="btn btn--brand btn--sm" onClick={startEdit}>Edit profile</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
