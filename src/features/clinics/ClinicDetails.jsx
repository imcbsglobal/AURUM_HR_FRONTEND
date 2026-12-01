import Icon from '../../components/ui/Icon'

export default function ClinicDetails({ clinicProfile, user, name, verified, verificationStatus }) {
  const isVerified = verified ?? Boolean(clinicProfile?.is_verified)
  const status = verificationStatus || clinicProfile?.verification_status || (isVerified ? 'Verified' : 'Pending')
  const statusTone = String(status).toLowerCase() === 'verified' ? 'verified' : String(status).toLowerCase() === 'rejected' ? 'rejected' : 'pending'
  const rows = [
    { label: 'Clinic name', value: clinicProfile.clinic_name || 'Not set', icon: 'building' },
    { label: 'Contact person', value: clinicProfile.contact_name || name || 'Not set', icon: 'user' },
    { label: 'Work email', value: user?.email || 'Not set', icon: 'mail' },
    { label: 'Mobile number', value: clinicProfile.phone || 'Not set', icon: 'message-square' },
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
        <span className={`psh-clinic__status psh-clinic__status--${statusTone}`}>
          <span /> {status}
        </span>
      </header>

      <dl className="psh-clinic__grid">
        {rows.map((row) => (
          <div className="psh-clinic__row" key={row.label}>
            <span className="psh-clinic__row-icon"><Icon name={row.icon} size={16} /></span>
            <div>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="psh-clinic__hint">
        <Icon name="shieldCheck" size={15} />
        AURUM reviews these details before your vacancies go live.
      </div>
    </section>
  )
}
