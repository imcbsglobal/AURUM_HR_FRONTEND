import { useEffect, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { profileApi } from '../../api'

export default function ClinicDetails({ clinicProfile, user, session, name, verified, verificationStatus, onProfileUpdated, onboarding = false, onOnboardingComplete }) {
  const isVerified = verified ?? Boolean(clinicProfile?.is_verified)
  const status = verificationStatus || clinicProfile?.verification_status || (isVerified ? 'Verified' : 'Pending')
  const statusTone = String(status).toLowerCase() === 'verified' ? 'verified' : String(status).toLowerCase() === 'rejected' ? 'rejected' : 'pending'
  const documentsLocked = isVerified || statusTone === 'verified'
  const [editing, setEditing] = useState(onboarding)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [documents, setDocuments] = useState([])
  const [pendingFiles, setPendingFiles] = useState([])
  const [documentsBusy, setDocumentsBusy] = useState(false)
  const [form, setForm] = useState({
    clinic_name: clinicProfile?.clinic_name || '',
    contact_name: clinicProfile?.contact_name || '',
    phone: clinicProfile?.phone || '',
    address: clinicProfile?.address || '',
    city: clinicProfile?.city || '',
    licence_number: clinicProfile?.licence_number || '',
  })

  useEffect(() => {
    setForm({
      clinic_name: clinicProfile?.clinic_name || '',
      contact_name: clinicProfile?.contact_name || '',
      phone: clinicProfile?.phone || '',
      address: clinicProfile?.address || '',
      city: clinicProfile?.city || '',
      licence_number: clinicProfile?.licence_number || '',
    })
  }, [clinicProfile])

  useEffect(() => {
    profileApi.listClinicDocuments(session.token)
      .then((loaded) => {
        setDocuments(loaded)
        onProfileUpdated?.({ ...clinicProfile, documents_count: loaded.length })
      })
      .catch(() => setDocuments([]))
  }, [session.token])

  const startEditing = () => {
    setError('')
    setEditing(true)
  }

  const cancelEditing = () => {
    setError('')
    setEditing(false)
  }

  async function saveDetails(event) {
    event.preventDefault()
    if (!form.clinic_name.trim()) {
      setError('Clinic name is required.')
      return
    }
    if (!documents.length) {
      setError('Upload at least one verification document before saving clinic details.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const updated = await profileApi.saveClinic(session.token, form)
      onProfileUpdated?.(updated)
      setEditing(false)
      onOnboardingComplete?.(updated)
    } catch (saveError) {
      setError(saveError.message || 'Could not save clinic details.')
    } finally {
      setSaving(false)
    }
  }

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const addFiles = (event) => {
    if (documentsLocked) return
    const selected = Array.from(event.target.files || [])
    setPendingFiles((current) => [...current, ...selected])
    event.target.value = ''
  }

  async function uploadPendingFiles() {
    if (documentsLocked || !pendingFiles.length) return
    setDocumentsBusy(true)
    setError('')
    try {
      const added = await profileApi.uploadClinicDocuments(session.token, pendingFiles)
      setDocuments((current) => {
        const next = [...added, ...current]
        onProfileUpdated?.({ ...clinicProfile, documents_count: next.length })
        return next
      })
      setPendingFiles([])
    } catch (uploadError) {
      setError(uploadError.message || 'Could not upload documents.')
    } finally {
      setDocumentsBusy(false)
    }
  }

  async function removeDocument(documentId) {
    if (documentsLocked) return
    setDocumentsBusy(true)
    try {
      await profileApi.deleteClinicDocument(session.token, documentId)
      setDocuments((current) => {
        const next = current.filter((document) => document.id !== documentId)
        onProfileUpdated?.({ ...clinicProfile, documents_count: next.length })
        return next
      })
    } catch (removeError) {
      setError(removeError.message || 'Could not remove document.')
    } finally {
      setDocumentsBusy(false)
    }
  }
  const rows = [
    { label: 'Clinic name', value: clinicProfile.clinic_name || 'Not set', icon: 'building' },
    { label: 'Contact person', value: clinicProfile.contact_name || name || 'Not set', icon: 'user' },
    { label: 'Work email', value: user?.email || 'Not set', icon: 'mail' },
    { label: 'Mobile number', value: clinicProfile.phone || 'Not set', icon: 'message-square' },
    { label: 'Company address', value: clinicProfile.address || 'Not set', icon: 'map-pin' },
    { label: 'City', value: clinicProfile.city || 'Not set', icon: 'map-pin' },
    { label: 'Licence no.', value: clinicProfile.licence_number || 'Not set', icon: 'file-text' },
  ]

  return (
    <section className="psh-clinic">

      <header className="psh-clinic__head">
        <div className="psh-clinic__identity">
          <div className="psh-clinic__icon">
            <Icon name="building" size={21} />
          </div>
          <div>
            <span className="psh-clinic__eyebrow">Clinic profile</span>
            <h2 className="psh-clinic__title">{clinicProfile.clinic_name || 'Your clinic'}</h2>
            <p className="psh-clinic__sub">Your verified information for AURUM listings.</p>
          </div>
        </div>
        <div className="psh-clinic__head-actions">
          <span className={`psh-clinic__status psh-clinic__status--${statusTone}`}><span /> {status}</span>
          {!editing && <button type="button" className="psh-clinic__edit" onClick={startEditing}><Icon name="edit" size={14} /> Edit details</button>}
        </div>
      </header>

      {editing ? (
        <form className="psh-clinic__edit-form" onSubmit={saveDetails}>
          <div className="psh-clinic__form-grid">
            {[
              ['clinic_name', 'Clinic name', 'building'],
              ['contact_name', 'Contact person', 'user'],
              ['phone', 'Mobile number', 'message-square'],
              ['address', 'Company address', 'map-pin'],
              ['city', 'City', 'map-pin'],
              ['licence_number', 'Licence no.', 'file-text'],
            ].map(([field, label, icon]) => (
              <label className="psh-clinic__field" key={field}>
                <span><Icon name={icon} size={14} /> {label}</span>
                <input value={form[field]} onChange={updateField(field)} maxLength={field === 'clinic_name' ? 140 : field === 'contact_name' ? 120 : field === 'phone' ? 24 : field === 'city' ? 80 : 60} />
              </label>
            ))}
          </div>
          {error && <p className="psh-clinic__error" role="alert">{error}</p>}
          <div className="psh-clinic__edit-actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={cancelEditing} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn--brand btn--sm" disabled={saving}>{saving ? 'Saving…' : 'Save details'}</button>
          </div>
          <div className="psh-clinic__documents">
            <div className="psh-clinic__documents-head">
              <div><strong>Verification documents <em>(minimum 1 required)</em></strong><small>Add your clinic certificate or licence so AURUM can verify your profile.</small></div>
            </div>
            {documentsLocked && <div className="psh-clinic__documents-locked"><Icon name="lock" size={17} /><span><strong>Documents locked after verification</strong><small>These documents are protected because AURUM has verified your clinic.</small></span></div>}
            {!documentsLocked && <label className="psh-clinic__upload-zone">
              <span className="psh-clinic__upload-icon"><Icon name="file" size={19} /></span>
              <span className="psh-clinic__upload-copy"><strong>Choose verification files</strong><small>PDF, JPG or PNG · up to 10 MB per file</small></span>
              <span className="psh-clinic__upload-action">Browse files</span>
              <input type="file" accept="application/pdf,image/*" multiple onChange={addFiles} />
            </label>}
            {!documentsLocked && pendingFiles.length > 0 && <div className="psh-clinic__pending-files">{pendingFiles.map((file, index) => <span key={`${file.name}-${index}`}><Icon name="file" size={13} /> {file.name}</span>)}</div>}
            {!documentsLocked && <button type="button" className="btn btn--ghost btn--sm" onClick={uploadPendingFiles} disabled={!pendingFiles.length || documentsBusy}>{documentsBusy ? 'Uploading…' : 'Upload selected files'}</button>}
          </div>
          {!documentsLocked && <button type="button" className="btn btn--brand btn--sm psh-clinic__upload-submit" onClick={uploadPendingFiles} disabled={!pendingFiles.length || documentsBusy}>
            {documentsBusy ? 'Uploading...' : pendingFiles.length ? `Upload ${pendingFiles.length} selected file${pendingFiles.length === 1 ? '' : 's'}` : 'Select a file to upload'}
          </button>}
        </form>
      ) : (
        <dl className="psh-clinic__grid">
          {rows.map((row) => (
            <div className="psh-clinic__row" key={row.label}>
              <span className="psh-clinic__row-icon"><Icon name={row.icon} size={16} /></span>
              <div><dt>{row.label}</dt><dd>{row.value}</dd></div>
            </div>
          ))}
        </dl>
      )}

      <div className="psh-clinic__documents psh-clinic__documents--view">
        <div className="psh-clinic__documents-head">
          <div><strong>Verification documents</strong><small>Documents shared with AURUM for clinic verification.</small></div>
          {!editing && (documentsLocked ? <span className="psh-clinic__documents-badge"><Icon name="lock" size={13} /> Locked after verification</span> : <button type="button" className="psh-clinic__add-file" onClick={startEditing}><Icon name="file" size={14} /> Upload documents</button>)}
        </div>
        {documents.length ? (
          <div className="psh-clinic__document-list">
            {documents.map((document) => (
              <div className="psh-clinic__document" key={document.id}>
                <Icon name="file" size={17} />
                <a href={document.url}>{document.name}</a>
                {documentsLocked ? <span className="psh-clinic__document-lock" aria-label="Document locked after verification"><Icon name="lock" size={13} /></span> : <button type="button" onClick={() => removeDocument(document.id)} disabled={documentsBusy} aria-label={`Remove ${document.name}`}><Icon name="close" size={13} /></button>}
              </div>
            ))}
          </div>
        ) : <p className="psh-clinic__documents-empty">No documents uploaded yet.</p>}
      </div>

      <div className="psh-clinic__hint">
        <Icon name="shieldCheck" size={15} />
        {documentsLocked ? 'Your verification documents are locked because your clinic is verified.' : 'AURUM reviews these details before your vacancies go live.'}
      </div>
    </section>
  )
}
