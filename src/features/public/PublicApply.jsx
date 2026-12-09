import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { applicationsApi } from '../../api'
import { useToast } from '../../components/ui/Toast.jsx'
import Icon from '../../components/ui/Icon'
import Logo from '../../components/ui/Logo'

export default function PublicApply() {
  const { clinicId } = useParams()
  const { pushToast } = useToast()

  const [clinic, setClinic] = useState(null)
  const [vacancies, setVacancies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [titleQuery, setTitleQuery] = useState('')
  const [placeQuery, setPlaceQuery] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState('')

  const [selectedVacancy, setSelectedVacancy] = useState(null)
  const [showApplication, setShowApplication] = useState(false)
  const [applying, setApplying] = useState(false)
  const [parsingCv, setParsingCv] = useState(false)
  const [cvFile, setCvFile] = useState(null)
  const [cvFound, setCvFound] = useState([])
  const [cvError, setCvError] = useState('')
  const [applyStep, setApplyStep] = useState('upload')
  const [detailsVerified, setDetailsVerified] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    specialty: '',
    experience_years: '',
    education: '',
    skills: '',
    location: '',
    summary: '',
  })

  useEffect(() => {
    async function fetchClinicVacancies() {
      setLoading(true)
      setError('')
      try {
        const data = await applicationsApi.getPublicClinicVacancies(clinicId)
        setClinic(data.clinic)
        setVacancies(data.vacancies)
      } catch (err) {
        setError(err.message || 'Could not load clinic vacancies.')
      } finally {
        setLoading(false)
      }
    }
    fetchClinicVacancies()
  }, [clinicId])

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setDetailsVerified(false)
  }

  const resetForm = () => {
    setFormData({
      full_name: '',
      email: '',
      phone: '',
      specialty: '',
      experience_years: '',
      education: '',
      skills: '',
      location: '',
      summary: '',
    })
    setCvFile(null)
    setCvFound([])
    setCvError('')
    setApplyStep('upload')
    setDetailsVerified(false)
  }

  const openApply = (vacancy) => {
    resetForm()
    setSelectedVacancy(vacancy)
    setShowApplication(true)
  }

  const openDetails = (vacancy) => {
    setSelectedVacancy(vacancy)
    setShowApplication(false)
  }

  const backToDetails = () => {
    setShowApplication(false)
  }

  const closeApply = () => {
    setSelectedVacancy(null)
    setShowApplication(false)
    resetForm()
  }

  const handleCvChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setCvFile(file)
    setCvError('')
    setParsingCv(true)
    try {
      const parsed = await applicationsApi.parsePublicResume(file)
      const suggestions = parsed.suggestions || {}
      setCvFound(parsed.found || [])
      setFormData((previous) => ({
        ...previous,
        ...Object.fromEntries(
          Object.entries(suggestions)
            .filter(([key]) => key !== 'registration_number')
            .map(([key, value]) => [key, String(value ?? '')])
        ),
      }))
      setApplyStep('details')
      setDetailsVerified(false)
      pushToast('CV details fetched. Please check and edit them before applying.', 'success')
    } catch (err) {
      if (err.status === 404) {
        setCvError('CV reading is unavailable because the deployed backend is outdated. Please deploy the latest backend, then try again.')
      } else {
        setCvFile(null)
        setCvError(err.message || 'Could not read this CV.')
      }
    } finally {
      setParsingCv(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!selectedVacancy) return

    const required = ['full_name', 'email', 'phone']
    const missing = required.filter(field => !formData[field]?.trim())
    if (missing.length > 0) {
      pushToast(`Please fill in all required fields: ${missing.join(', ')}`, 'error')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      pushToast('Please enter a valid email address.', 'error')
      return
    }

    setApplying(true)
    try {
      const formDataToSend = new FormData()
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, value)
      })
      if (cvFile) formDataToSend.append('cv_file', cvFile)

      await applicationsApi.publicApply(selectedVacancy.id, formDataToSend)
      pushToast('Application submitted successfully! The clinic will review your profile and contact you if shortlisted.', 'success')
      closeApply()
    } catch (err) {
      pushToast(err.message || 'Could not submit application. Please try again.', 'error')
    } finally {
      setApplying(false)
    }
  }

  const verifyDetails = () => {
    const required = ['full_name', 'email', 'phone']
    const missing = required.filter((field) => !formData[field]?.trim())
    if (missing.length) {
      pushToast(`Please complete: ${missing.join(', ')}`, 'error')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      pushToast('Please enter a valid email address.', 'error')
      return
    }
    setDetailsVerified(true)
    setApplyStep('confirm')
  }

  const specialtyOptions = useMemo(
    () => [...new Set(vacancies.map((item) => item.specialty).filter(Boolean))].sort(),
    [vacancies]
  )

  const visibleVacancies = useMemo(() => {
    const title = titleQuery.trim().toLowerCase()
    const place = placeQuery.trim().toLowerCase()
    return vacancies.filter((vacancy) => {
      if (title && !`${vacancy.title} ${vacancy.specialty}`.toLowerCase().includes(title)) return false
      if (place && !`${vacancy.city} ${vacancy.clinic}`.toLowerCase().includes(place)) return false
      if (specialtyFilter && vacancy.specialty !== specialtyFilter) return false
      return true
    })
  }, [vacancies, titleQuery, placeQuery, specialtyFilter])

  if (loading) {
    return (
      <div className="public-apply-loading">
        <div className="spinner" />
        <p>Loading clinic vacancies…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="public-apply-error">
        <Icon name="close" size={32} />
        <strong>Couldn't load vacancies</strong>
        <p>{error}</p>
        <Link to="/" className="btn btn--brand">Back to home</Link>
      </div>
    )
  }

  return (
    <div className="public-apply">
      {/* Header */}
      <header className="public-apply__header">
        <div className="public-apply__brand">
          <Link to="/" className="public-apply__logo" aria-label="AURUM HR home">
            <Logo size="md" tone="light" />
          </Link>
          <span className="public-apply__tag">Apply directly</span>
        </div>
      </header>

      <main className="public-apply__main">
        <header className="public-apply__job-hero">
          <div>
            <p className="public-apply__job-eyebrow"><span /> Careers</p>
            <h1>Job openings</h1>
            <p>Browse roles and apply directly to {clinic?.name || 'this clinic'}.</p>
          </div>
          <span className="public-apply__job-hero-icon" aria-hidden="true"><Icon name="briefcase" size={22} /></span>
        </header>

        {/* Vacancies list or Application form */}
        {selectedVacancy && showApplication ? (
          /* Application Form - Simple direct apply */
          <section className="public-apply__form-section">
            <div className="public-apply__form-card">
              <header className="public-apply__form-header">
                <button type="button" className="public-apply__back" onClick={backToDetails}>
                  <Icon name="arrow" size={16} style={{ transform: 'rotate(180deg)' }} />
                  Back to vacancies
                </button>
                <div>
                  <span className="eyebrow">Apply for</span>
                  <h2>{selectedVacancy.title}</h2>
                  <p>{selectedVacancy.specialty} • {selectedVacancy.city} • {selectedVacancy.employment_type}</p>
                </div>
              </header>

              <div className="public-apply__steps" aria-label="Application steps">
                {['upload', 'details', 'confirm'].map((step, index) => (
                  <div key={step} className={`public-apply__step${applyStep === step ? ' is-active' : ''}${['details', 'confirm'].indexOf(applyStep) > index ? ' is-done' : ''}`}>
                    <span>{['details', 'confirm'].indexOf(applyStep) > index ? '✓' : index + 1}</span>
                    {step === 'upload' ? 'Upload CV' : step === 'details' ? 'Check details' : 'Verify & apply'}
                  </div>
                ))}
              </div>

              {applyStep === 'upload' && (
                <div className="public-apply__cv-screen">
                  <div className="public-apply__cv-icon"><Icon name="file" size={28} /></div>
                  <h3>Start with your CV</h3>
                  <p>Upload your CV first. We’ll fetch your candidate details, then you can edit and verify everything before applying.</p>
                  <label className="btn btn--brand public-apply__upload-btn" htmlFor="cv_file">
                    {parsingCv ? 'Reading CV…' : 'Choose CV'}
                  </label>
                  <input id="cv_file" type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={handleCvChange} disabled={parsingCv || applying} hidden />
                  <small>PDF, DOCX or TXT · up to 5 MB</small>
                  {cvError && <p className="public-apply__cv-error" role="alert">{cvError}</p>}
                </div>
              )}

              {applyStep === 'details' && (
                <div className="public-apply__form">
                <div className="public-apply__cv-summary">
                  <Icon name="file" size={16} />
                  <span><strong>{cvFile?.name}</strong> · details fetched from CV</span>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setApplyStep('upload')}>Replace CV</button>
                </div>
                <p className="public-apply__edit-note">Review the details we found. You can edit any field before continuing.</p>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="full_name">Full name *</label>
                    <input
                      type="text"
                      id="full_name"
                      value={formData.full_name}
                      onChange={(e) => handleChange('full_name', e.target.value)}
                      required
                      placeholder="Dr. Jane Smith"
                      autoComplete="name"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="email">Email *</label>
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      required
                      placeholder="jane@clinic.com"
                      autoComplete="email"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="phone">Phone *</label>
                    <input
                      type="tel"
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      required
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="specialty">Specialty</label>
                    <input
                      type="text"
                      id="specialty"
                      value={formData.specialty}
                      onChange={(e) => handleChange('specialty', e.target.value)}
                      placeholder="e.g., Orthodontics, Oral Surgery"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="experience_years">Experience (years)</label>
                    <input
                      type="number"
                      id="experience_years"
                      value={formData.experience_years}
                      onChange={(e) => handleChange('experience_years', e.target.value)}
                      min="0"
                      max="50"
                      placeholder="5"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="education">Education</label>
                    <textarea id="education" rows="2" value={formData.education} onChange={(e) => handleChange('education', e.target.value)} placeholder="BDS, MDS, college" />
                  </div>

                  <div className="form-field">
                    <label htmlFor="skills">Skills</label>
                    <textarea id="skills" rows="2" value={formData.skills} onChange={(e) => handleChange('skills', e.target.value)} placeholder="Clinical skills" />
                  </div>

                  <div className="form-field">
                    <label htmlFor="location">City</label>
                    <input id="location" value={formData.location} onChange={(e) => handleChange('location', e.target.value)} placeholder="Kochi" />
                  </div>

                  <div className="form-field">
                    <label htmlFor="summary">Short summary</label>
                    <textarea id="summary" rows="2" value={formData.summary} onChange={(e) => handleChange('summary', e.target.value)} placeholder="A short introduction" />
                  </div>
                </div>

                <div className="public-apply__actions">
                  <button type="button" className="btn btn--ghost" onClick={closeApply}>Cancel</button>
                  <button type="button" className="btn btn--brand" onClick={verifyDetails}>Continue to verify</button>
                </div>
                </div>
              )}

              {applyStep === 'confirm' && (
                <form onSubmit={handleSubmit} className="public-apply__form">
                  <div className="public-apply__confirm-card">
                    <div className="public-apply__confirm-icon"><Icon name="check" size={24} /></div>
                    <h3>Verify your candidate details</h3>
                    <p>Your CV and details will be sent to the clinic for this job opening.</p>
                    <div className="public-apply__confirm-summary">
                      <div><span>Name</span><strong>{formData.full_name}</strong></div>
                      <div><span>Email</span><strong>{formData.email}</strong></div>
                      <div><span>Phone</span><strong>{formData.phone}</strong></div>
                      <div><span>Specialty</span><strong>{formData.specialty || 'Not provided'}</strong></div>
                      <div><span>Experience</span><strong>{formData.experience_years ? `${formData.experience_years} years` : 'Not provided'}</strong></div>
                      <div><span>Education</span><strong>{formData.education || 'Not provided'}</strong></div>
                      <div><span>Skills</span><strong>{formData.skills || 'Not provided'}</strong></div>
                      <div><span>City</span><strong>{formData.location || 'Not provided'}</strong></div>
                      <div><span>Summary</span><strong>{formData.summary || 'Not provided'}</strong></div>
                      <div><span>CV</span><strong>{cvFile?.name}</strong></div>
                    </div>
                    <label className="public-apply__verify-check">
                      <input type="checkbox" checked={detailsVerified} onChange={(event) => setDetailsVerified(event.target.checked)} />
                      <span>These details are correct and I want to apply for this role.</span>
                    </label>
                  </div>
                  <div className="public-apply__actions">
                    <button type="button" className="btn btn--ghost" onClick={() => setApplyStep('details')}>Edit details</button>
                    <button type="submit" className="btn btn--brand" disabled={applying || !detailsVerified}>
                      {applying ? <><span className="spinner-sm" />Submitting…</> : 'Submit application'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>
        ) : selectedVacancy ? (
          <section className="public-apply__detail-section">
            <div className="public-apply__detail-card">
              <button type="button" className="public-apply__back" onClick={closeApply}>
                <Icon name="arrow" size={16} style={{ transform: 'rotate(180deg)' }} />
                Back to vacancies
              </button>

              <div className="public-apply__detail-hero">
                <div className="public-apply__detail-icon"><Icon name="briefcase" size={30} /></div>
                <div>
                  <span className="public-apply__detail-kicker"><i /> OPEN POSITION</span>
                  <h2>{selectedVacancy.title}</h2>
                  <div className="public-apply__detail-meta">
                    <span>{selectedVacancy.specialty}</span>
                    <span>{selectedVacancy.city}</span>
                    <span>{selectedVacancy.employment_type}</span>
                  </div>
                </div>
              </div>

              <div className="public-apply__detail-stats">
                <div><span>Experience</span><strong>{selectedVacancy.experience_years ? `${selectedVacancy.experience_years}+ years` : 'Entry level'}</strong></div>
                <div><span>Location</span><strong>{selectedVacancy.city}</strong></div>
                <div><span>Employment</span><strong>{selectedVacancy.employment_type}</strong></div>
                <div><span>Applications</span><strong>Open now</strong></div>
              </div>

              <div className="public-apply__detail-copy">
                <h3>About this role</h3>
                <p>{selectedVacancy.description || `Join ${clinic?.name || 'this clinic'} and contribute to a patient-focused dental team.`}</p>
                {selectedVacancy.salary && <p><strong>Compensation:</strong> {selectedVacancy.salary}</p>}
              </div>

              <div className="public-apply__detail-actions">
                <button type="button" className="btn btn--brand" onClick={() => openApply(selectedVacancy)}>
                  Apply for this role <Icon name="arrow" size={15} />
                </button>
                <small>Upload your resume/CV to start your application.</small>
              </div>
            </div>
          </section>
        ) : (
          /* Vacancies List */
          <section className="public-apply__vacancies">
            <header className="public-apply__vacancies-header">
              <div>
                <h2>Browse jobs</h2>
                <p>{vacancies.length} {vacancies.length === 1 ? 'vacancy' : 'vacancies'} available</p>
              </div>
              <div className="public-apply__job-tabs" aria-label="Application options">
                <span className="is-active">Browse jobs</span>
                <span>Apply directly</span>
              </div>
            </header>

            <div className="public-apply__filters">
              <label><Icon name="search" size={15} /><input value={titleQuery} onChange={(event) => setTitleQuery(event.target.value)} placeholder="Job title or specialty" /></label>
              <label><Icon name="search" size={15} /><input value={placeQuery} onChange={(event) => setPlaceQuery(event.target.value)} placeholder="Place or clinic" /></label>
              <label className="public-apply__specialty"><span>Specialty</span><select value={specialtyFilter} onChange={(event) => setSpecialtyFilter(event.target.value)}><option value="">All specialties</option>{specialtyOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
            </div>

            {visibleVacancies.length === 0 ? (
              <div className="public-apply__empty">
                <Icon name="briefcase" size={32} />
                <strong>No open positions</strong>
                <p>This clinic doesn't have any published vacancies at the moment.</p>
              </div>
            ) : (
              <div className="public-apply__vacancies-grid">
                {visibleVacancies.map((vacancy) => (
                  <article
                    key={vacancy.id}
                    className="public-apply__vacancy-card"
                    role="button"
                    tabIndex={0}
                    onClick={() => openDetails(vacancy)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') openDetails(vacancy)
                    }}
                  >
                    <div className="public-apply__vacancy-icon">
                      <Icon name="briefcase" size={20} />
                    </div>
                    <h3>{vacancy.title}</h3>
                    <p className="public-apply__vacancy-meta">
                      <span>{vacancy.specialty}</span>
                      <span>•</span>
                      <span>{vacancy.city}</span>
                      <span>•</span>
                      <span>{vacancy.employment_type}</span>
                    </p>
                    {vacancy.experience_years > 0 && (
                      <p className="public-apply__vacancy-exp">
                        <Icon name="award" size={14} />
                        {vacancy.experience_years}+ years experience
                      </p>
                    )}
                    {vacancy.salary && (
                      <p className="public-apply__vacancy-salary">
                        <Icon name="dollar" size={14} />
                        {vacancy.salary}
                      </p>
                    )}
                    {vacancy.description && (
                      <p className="public-apply__vacancy-desc">{vacancy.description}</p>
                    )}
                    <button
                      type="button"
                      className="btn btn--brand btn--sm public-apply__apply-btn"
                      onClick={(event) => {
                        event.stopPropagation()
                        openDetails(vacancy)
                      }}
                    >
                      View details
                      <Icon name="arrow" size={14} />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="public-apply__footer">
        <Link to="/">← Back to AURUM HR</Link>
        <p>Powered by AURUM HR — Kerala's first dental workforce network</p>
      </footer>
    </div>
  )
}
