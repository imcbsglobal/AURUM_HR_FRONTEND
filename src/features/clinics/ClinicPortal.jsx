import { useEffect, useState } from 'react'
import Icon from '../../components/ui/Icon'
import PortalShell from '../shared/PortalShell'
import ClinicDetails from './ClinicDetails'
import ClinicVacancies from '../vacancies/ClinicVacancies'
import ClinicApplicationsProfessional from '../applications/ClinicApplicationsProfessional'
import ClinicInterviewsProfessional from '../applications/ClinicInterviewsProfessional'

const WORKSPACE = {
  heading: 'Clinic workspace',
  lede: 'Your vacancies, applications and interviews will live here. AURUM verifies the clinic before anything goes live.',
  cards: [
    { icon: 'briefcase', title: 'Vacancies',   note: 'Create roles and manage listing status' },
    { icon: 'users',     title: 'Applicants',  note: 'Shared profiles to screen and compare' },
    { icon: 'calendar',  title: 'Interviews',  note: 'Scheduled slots and selection decisions' },
  ],
}

function ClinicOnboarding({ clinicProfile, user, session, name, verified, verificationStatus, onProfileUpdated }) {
  const [open, setOpen] = useState(false)
  const dismissedKey = `aurum-clinic-onboarding-dismissed:${user?.id || user?.email || session?.token || 'account'}`

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(dismissedKey, '1')
    } catch {
      // Session storage may be unavailable in private or restricted browsers.
    }
    setOpen(false)
  }

  useEffect(() => {
    const needsSetup = Boolean(
      !verified
      && clinicProfile?.clinic_name
      && (!clinicProfile.address || !clinicProfile.city || !clinicProfile.licence_number || !clinicProfile.documents_count),
    )
    if (!needsSetup) {
      setOpen(false)
      return
    }
    let dismissed = false
    try {
      dismissed = window.sessionStorage.getItem(dismissedKey) === '1'
    } catch {
      dismissed = false
    }
    setOpen(!dismissed)
  }, [dismissedKey, verified, clinicProfile?.clinic_name, clinicProfile?.address, clinicProfile?.city, clinicProfile?.licence_number, clinicProfile?.documents_count])

  if (!open) return null

  return (
    <div className="clinic-onboarding-backdrop" role="presentation">
      <section className="clinic-onboarding-dialog" role="dialog" aria-modal="true" aria-labelledby="clinic-onboarding-title">
        <button type="button" className="clinic-onboarding-close" onClick={dismiss} aria-label="Close clinic setup">
          <Icon name="close" size={18} />
        </button>
        <div className="clinic-onboarding-intro">
          <span className="clinic-onboarding-icon"><Icon name="building" size={20} /></span>
          <div>
            <span className="clinic-onboarding-eyebrow">One last setup step</span>
            <h2 id="clinic-onboarding-title">Complete your clinic profile</h2>
            <p>Add your company details and verification documents so AURUM can review your clinic properly.</p>
          </div>
        </div>
        <ClinicDetails
          clinicProfile={clinicProfile}
          user={user}
          session={session}
          name={name}
          verified={verified}
          verificationStatus={verificationStatus}
          onboarding
          onProfileUpdated={onProfileUpdated}
          onOnboardingComplete={dismiss}
        />
      </section>
    </div>
  )
}

export default function ClinicPortal() {
  return (
    <PortalShell
      role="clinic"
      workspace={WORKSPACE}
      defaultSection="overview"
      renderSidebarDetails={({ clinicProfile }) => (
        <>
          <div className="sh__meta-row">
            <span>City</span>
            <strong>{clinicProfile.city || 'Not set'}</strong>
          </div>
          <div className="sh__meta-row">
            <span>Phone</span>
            <strong>{clinicProfile.phone || 'Not set'}</strong>
          </div>
          <div className="sh__meta-row">
            <span>Status</span>
            <strong className={clinicProfile.is_verified ? 'sh__meta-good' : 'sh__meta-warn'}>
              {clinicProfile.verification_status || (clinicProfile.is_verified ? 'Verified' : 'Pending')}
            </strong>
          </div>
        </>
      )}
      renderMain={({ user, setUser, session, clinicProfile, name, activeSection }) => {
        const mergeClinicProfile = (profile) => setUser((current) => ({
          ...current,
          profile: { ...current?.profile, ...profile },
        }))
        const verified = Boolean(clinicProfile?.is_verified)
        const vStatus = clinicProfile?.verification_status || (verified ? 'Verified' : 'Pending')
        const showVerifyBanner = !verified
        const isRejected = vStatus === 'Rejected'

        return (
          <>
            <ClinicOnboarding
              clinicProfile={clinicProfile}
              user={user}
              session={session}
              name={name}
              verified={verified}
              verificationStatus={vStatus}
              onProfileUpdated={mergeClinicProfile}
            />
            {isRejected && (
              <div className="clinic-verification-alert clinic-verification-alert--rejected" role="alert">
                <strong>Your clinic verification was rejected.</strong>{' '}
                {clinicProfile.rejection_reason || 'Please review your clinic details and contact AURUM for the next steps.'}
              </div>
            )}

            {showVerifyBanner && !isRejected && (
              <div
                role="alert"
                style={{
                  marginBottom: 16,
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: '1px solid rgba(232,135,42,0.45)',
                  background: '#FFF7ED',
                  color: '#9A3412',
                  fontSize: '0.88rem',
                  lineHeight: 1.5,
                }}
              >
                <strong>Your account is not verified yet.</strong> You can do all activities in the app, but your job-related details and listings won’t be visible to candidates until AURUM verifies your clinic.
              </div>
            )}

            {!clinicProfile.documents_count && (
              <div className="clinic-documents-required" role="alert">
                <Icon name="file" size={16} />
                <span><strong>Verification document required.</strong> Upload at least one clinic document in Clinic details before using vacancies, applicants, or interviews.</span>
              </div>
            )}

            {activeSection === 'overview' && (
              <div className="psh-cards">
                {WORKSPACE.cards.map((item) => (
                  <article className="psh-card" key={item.title}>
                    <div className="psh-card__icon">
                      <Icon name={item.icon} size={18} />
                    </div>
                    <h3 className="psh-card__title">{item.title}</h3>
                    <p className="psh-card__note">{item.note}</p>
                    <span className="psh-card__status">{verified ? 'Verified' : vStatus}</span>
                  </article>
                ))}
              </div>
            )}
            {activeSection === 'clinic'     && <ClinicDetails clinicProfile={clinicProfile} user={user} session={session} name={name} verified={verified} verificationStatus={vStatus} onProfileUpdated={mergeClinicProfile} />}
            {activeSection === 'Vacancies'  && <ClinicVacancies />}
            {activeSection === 'Applicants' && <ClinicApplicationsProfessional />}
            {activeSection === 'Interviews' && <ClinicInterviewsProfessional />}
            {WORKSPACE.cards.some((c) => c.title === activeSection && !['Vacancies', 'Applicants', 'Interviews'].includes(c.title)) && (
              <div className="psh-placeholder">
                <span className="psh-placeholder__icon">
                  <Icon name={WORKSPACE.cards.find((c) => c.title === activeSection).icon} size={22} />
                </span>
                <h2>{activeSection}</h2>
                <p>{WORKSPACE.cards.find((c) => c.title === activeSection).note}</p>
                <span className="psh-tag">Coming soon</span>
              </div>
            )}
          </>
        )
      }}
    />
  )
}
