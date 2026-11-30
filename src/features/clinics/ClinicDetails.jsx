import Icon from '../../components/ui/Icon'

export default function ClinicDetails({ clinicProfile, user, name }) {
  return (
    <section className="clinic-details">
      <div className="clinic-details__head">
        <span className="portal__icon"><Icon name="building" size={20} /></span>
        <div>
          <h2>{clinicProfile.clinic_name || 'Your clinic'}</h2>
          <p>These details are used for verification and listings.</p>
        </div>
      </div>
      <dl className="clinic-details__grid">
        <div>
          <dt>Clinic name</dt>
          <dd>{clinicProfile.clinic_name || 'Not set'}</dd>
        </div>
        <div>
          <dt>Contact person</dt>
          <dd>{clinicProfile.contact_name || name}</dd>
        </div>
        <div>
          <dt>Work email</dt>
          <dd>{user?.email || 'Not set'}</dd>
        </div>
        <div>
          <dt>Mobile number</dt>
          <dd>{clinicProfile.phone || 'Not set'}</dd>
        </div>
        <div>
          <dt>City</dt>
          <dd>{clinicProfile.city || 'Not set'}</dd>
        </div>
      </dl>
    </section>
  )
}
