import { Link } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import { useOperations } from './store'

/* ── helpers ───────────────────────────────────────────────── */

function pct(a, b) {
  if (!b) return 0
  return Math.round((a / b) * 100)
}

/** Top N items by frequency in an array of string values */
function topN(arr, n = 4) {
  const freq = {}
  arr.forEach((v) => { if (v) freq[v] = (freq[v] || 0) + 1 })
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([label, count]) => ({ label, count }))
}

/** Derive recent join entries from real data */
function buildActivity(clinics, candidates, vacancies) {
  const events = []

  clinics.forEach((c) => {
    if (c.status === 'Pending') {
      events.push({
        icon: 'building',
        title: `${c.name} requested verification`,
        detail: `${c.city || '—'} · ${c.contact || '—'}`,
        joined: c.joined,
        _sort: c.id,
        type: 'pending',
      })
    } else if (c.status === 'Verified') {
      events.push({
        icon: 'check',
        title: `${c.name} verified`,
        detail: `${c.city || '—'}`,
        joined: c.joined,
        _sort: c.id,
        type: 'verified',
      })
    }
  })

  candidates.forEach((c) => {
    if (c.status === 'Pending') {
      events.push({
        icon: 'badge',
        title: `${c.name} joined as candidate`,
        detail: `${c.specialty || 'Specialty not set'} · ${c.email || '—'}`,
        joined: c.joined,
        _sort: c.id,
        type: 'pending',
      })
    }
  })

  vacancies.forEach((v) => {
    if (v.status === 'Published' || v.status === 'Live') {
      events.push({
        icon: 'briefcase',
        title: `${v.title} published`,
        detail: `${v.clinic || '—'} · ${v.city || '—'}`,
        joined: v.posted,
        _sort: v.id,
        type: 'vacancy',
      })
    }
  })

  // sort by id descending (newest first), show latest 6
  return events.sort((a, b) => b._sort - a._sort).slice(0, 6)
}

/* ── sub-components ─────────────────────────────────────────── */

function StatCard({ icon, label, value, note, tone = 'violet', loading = false }) {
  return (
    <article className={`ops2-stat ops2-stat--${tone}`}>
      <div className="ops2-stat__accent" />
      <div className="ops2-stat__icon-wrap">
        <Icon name={icon} size={18} />
      </div>
      <span className="ops2-stat__label">{label}</span>
      <strong className="ops2-stat__value">
        {loading ? <span className="dash-skeleton dash-skeleton--val" /> : value}
      </strong>
      <span className="ops2-stat__note">
        {loading ? <span className="dash-skeleton dash-skeleton--note" /> : note}
      </span>
    </article>
  )
}

function BarRow({ label, count, max, color }) {
  const w = max ? Math.max(4, Math.round((count / max) * 100)) : 0
  return (
    <div className="dash-bar-row">
      <span className="dash-bar-row__label">{label}</span>
      <div className="dash-bar-row__track">
        <div
          className="dash-bar-row__fill"
          style={{ width: `${w}%`, background: color || 'var(--violet)' }}
        />
      </div>
      <span className="dash-bar-row__val">{count}</span>
    </div>
  )
}

function SectionCard({ title, subtitle, linkTo, linkLabel, children, action, className = '' }) {
  return (
    <section className={`ops2-card ${className}`.trim()}>
      <div className="ops2-card__header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {linkTo && (
          <Link className="ops2-card__link" to={linkTo}>
            {linkLabel || 'View all'}
            <Icon name="arrow" size={13} />
          </Link>
        )}
        {action}
      </div>
      {children}
    </section>
  )
}

function EmptyState({ icon, title, detail }) {
  return (
    <div className="ops2-empty ops2-empty--lg">
      <div className="ops2-empty__icon"><Icon name={icon} size={22} /></div>
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  )
}

/* ── main dashboard ─────────────────────────────────────────── */

export default function Dashboard() {
  const {
    clinics, candidates, vacancies, applications,
    clinicLoading, candidateLoading, vacancyLoading, appLoading,
  } = useOperations()

  const loading = clinicLoading || candidateLoading || vacancyLoading

  /* ── derived clinic metrics ── */
  const verifiedClinics   = clinics.filter((c) => c.status === 'Verified').length
  const pendingClinics    = clinics.filter((c) => c.status === 'Pending').length
  const rejectedClinics   = clinics.filter((c) => c.status === 'Rejected').length

  /* ── derived candidate metrics ── */
  const verifiedCandidates = candidates.filter((c) => c.status === 'Verified').length
  const pendingCandidates  = candidates.filter((c) => c.status === 'Pending').length
  const withCV             = candidates.filter((c) => c.resume_name).length
  const withProfile        = candidates.filter((c) => c.details_confirmed).length

  /* ── derived vacancy metrics ── */
  const liveVacancies    = vacancies.filter((v) => v.status === 'Published' || v.status === 'Live').length
  const draftVacancies   = vacancies.filter((v) => v.status === 'Draft').length
  const closedVacancies  = vacancies.filter((v) => v.status === 'Closed').length

  /* ── derived application metrics ── */
  const totalApplications  = applications.length
  const pendingApps        = applications.filter((a) => a.status === 'Pending').length
  const sharedApps         = applications.filter((a) => a.status === 'Shared').length
  const scheduledApps      = applications.filter((a) => a.scheduled).length

  /* ── pending review queue ── */
  const pendingCount = pendingClinics + pendingCandidates
  const queue = [
    ...clinics.filter((c) => c.status === 'Pending').map((c) => ({
      id: c.id, kind: 'clinic', title: c.name,
      detail: `${c.city || '—'} · ${c.contact || '—'}`,
    })),
    ...candidates.filter((c) => c.status === 'Pending').map((c) => ({
      id: c.id, kind: 'candidate', title: c.name,
      detail: `${c.specialty || 'Specialty not set'} · ${c.email || '—'}`,
    })),
  ].slice(0, 5)

  /* ── city distribution (top 5 from both clinics + candidates) ── */
  const allCities = [
    ...clinics.map((c) => c.city),
    ...candidates.map((c) => c.location),
  ].filter(Boolean)
  const topCities = topN(allCities, 5)
  const maxCityCount = topCities[0]?.count || 1

  /* ── specialty distribution (top 5 from candidates + vacancies) ── */
  const allSpecialties = [
    ...candidates.map((c) => c.specialty),
    ...vacancies.map((v) => v.specialty),
  ].filter(Boolean)
  const topSpecialties = topN(allSpecialties, 5)
  const maxSpecCount = topSpecialties[0]?.count || 1

  /* ── recent activity derived from real data ── */
  const activity = buildActivity(clinics, candidates, vacancies)

  /* ── vacancy breakdown for inline chart ── */
  const vacancyBreakdown = [
    { label: 'Live', count: liveVacancies, color: 'var(--teal)' },
    { label: 'Draft', count: draftVacancies, color: 'var(--ink-3)' },
    { label: 'Closed', count: closedVacancies, color: 'var(--coral)' },
  ]
  const maxVCount = Math.max(...vacancyBreakdown.map((v) => v.count), 1)
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'long', month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date())

  return (
    <div className="ops2-overview">
      {/* ── Page header ── */}
      <header className="ops2-page-head ops2-page-head--hero">
        <div>
          <span className="ops2-eyebrow">Operations overview</span>
          <h1>Network overview</h1>
          <p>Live data from clinics, candidates, vacancies and applications.</p>
        </div>
        <div className="ops2-page-head__right">
          <div className="ops2-page-head__status">
            <span className="ops2-page-head__live"><i /> Network live</span>
            <span>{today}</span>
          </div>
          <div className="ops2-page-head__actions">
            <Link className="btn btn--ghost btn--sm" to="/operations/applications">
              <Icon name="file" size={14} />
              Applications
            </Link>
            <Link className="btn btn--brand btn--sm" to="/operations/clinics">
              Manage clinics
              <Icon name="arrow" size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* ── 4 primary stat cards ── */}
      <section className="ops2-brief" aria-label="Overview briefing">
        <div className="ops2-brief__message">
          <span className="ops2-brief__spark">✦</span>
          <strong>AI briefing</strong>
          <span>{pendingCount ? `${pendingCount} verification${pendingCount === 1 ? '' : 's'} waiting` : 'Everything is up to date'}</span>
          <span>·</span>
          <span>{totalApplications - scheduledApps} applications awaiting interview</span>
        </div>
        <div className="ops2-brief__actions">
          <Link className="ops2-brief__btn ops2-brief__btn--accent" to="/operations/candidates">Review pending</Link>
          <Link className="ops2-brief__btn" to="/operations/applications">Open applications</Link>
        </div>
      </section>

      <section className="ops2-stats" aria-label="Network statistics">
        <StatCard
          icon="building" tone="gold" loading={clinicLoading}
          label="Clinics" value={clinics.length}
          note={`${verifiedClinics} verified · ${pendingClinics} pending`}
        />
        <StatCard
          icon="users" tone="violet" loading={candidateLoading}
          label="Candidates" value={candidates.length}
          note={`${verifiedCandidates} verified · ${pendingCandidates} pending`}
        />
        <StatCard
          icon="briefcase" tone="teal" loading={vacancyLoading}
          label="Vacancies" value={vacancies.length}
          note={`${liveVacancies} live · ${draftVacancies} draft`}
        />
        <StatCard
          icon="file" tone="coral" loading={appLoading}
          label="Applications" value={totalApplications}
          note={`${sharedApps} shared · ${scheduledApps} interviews`}
        />
      </section>

      {/* ── Row 2: Pending queue + Verification breakdown ── */}
      <div className="ops2-grid" style={{ marginTop: 16 }}>

        {/* Pending review queue */}
        <SectionCard
          title="Needs attention"
          subtitle={pendingCount > 0 ? `${pendingCount} pending verification` : 'Verification queue'}
          linkTo="/operations/candidates"
          linkLabel="View candidates"
        >
          {loading ? (
            <div className="ops2-empty"><span className="dash-skeleton dash-skeleton--list" /></div>
          ) : queue.length === 0 ? (
            <EmptyState icon="check" title="Queue clear" detail="All profiles have been reviewed." />
          ) : (
            <ul className="ops2-queue" aria-label="Pending reviews">
              {queue.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <span className={`ops2-queue__icon${item.kind === 'candidate' ? ' ops2-queue__icon--candidate' : ''}`}>
                    <Icon name={item.kind === 'clinic' ? 'building' : 'badge'} size={15} />
                  </span>
                  <span className="ops2-queue__text">
                    <strong className="ops2-queue__name">{item.title}</strong>
                    <small className="ops2-queue__detail">{item.detail}</small>
                  </span>
                  <Link
                    className="ops2-btn ops2-btn--sm ops2-btn--ghost"
                    to={item.kind === 'clinic' ? '/operations/clinics' : '/operations/candidates'}
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        {/* Verification breakdown */}
        <SectionCard title="Verification status" subtitle="Across clinics and candidates" className="ops2-card--verification">
          <div className="ops2-card__body">
            <div className="dash-veri-grid">
              <div className="dash-veri-block dash-veri-block--gold">
                <span className="dash-veri-block__label">Clinics</span>
                <div className="dash-veri-visual">
                  <div className="dash-veri-ring" style={{ '--ring-progress': `${pct(verifiedClinics, clinics.length)}%` }}>
                    <strong>{pct(verifiedClinics, clinics.length)}%</strong>
                  </div>
                  <div className="dash-veri-block__nums">
                    <span className="dash-veri-block__num"><strong>{verifiedClinics}</strong> verified</span>
                    <span className="dash-veri-block__num dash-veri-block__num--warn"><strong>{pendingClinics}</strong> pending</span>
                    <span className="dash-veri-block__num dash-veri-block__num--bad"><strong>{rejectedClinics}</strong> rejected</span>
                  </div>
                </div>
                <div className="dash-veri-block__bar">
                  <div
                    className="dash-veri-block__fill"
                    style={{ width: `${pct(verifiedClinics, clinics.length)}%` }}
                    title={`${pct(verifiedClinics, clinics.length)}% verified`}
                  />
                </div>
                <span className="dash-veri-block__pct">
                  {pct(verifiedClinics, clinics.length)}% verified
                </span>
              </div>

              <div className="dash-veri-block dash-veri-block--violet">
                <span className="dash-veri-block__label">Candidates</span>
                <div className="dash-veri-visual">
                  <div className="dash-veri-ring dash-veri-ring--violet" style={{ '--ring-progress': `${pct(verifiedCandidates, candidates.length)}%` }}>
                    <strong>{pct(verifiedCandidates, candidates.length)}%</strong>
                  </div>
                  <div className="dash-veri-block__nums">
                    <span className="dash-veri-block__num"><strong>{verifiedCandidates}</strong> verified</span>
                    <span className="dash-veri-block__num dash-veri-block__num--warn"><strong>{pendingCandidates}</strong> pending</span>
                    <span className="dash-veri-block__num"><strong>{withCV}</strong> with CV</span>
                  </div>
                </div>
                <div className="dash-veri-block__bar">
                  <div
                    className="dash-veri-block__fill dash-veri-block__fill--violet"
                    style={{ width: `${pct(verifiedCandidates, candidates.length)}%` }}
                  />
                </div>
                <span className="dash-veri-block__pct">
                  {pct(withProfile, candidates.length)}% profile complete
                </span>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* ── Row 3: Activity + City distribution ── */}
      <div className="ops2-grid" style={{ marginTop: 16 }}>

        {/* Recent activity from real data */}
        <SectionCard title="Recent activity" subtitle="Latest jobs and updates from the network" className="ops2-card--activity">
          {activity.length === 0 ? (
            <EmptyState icon="chart" title="No activity yet" detail="New joins and updates will appear here." />
          ) : (
            <ul className="ops2-activity" aria-label="Recent activity">
              {activity.map((item, i) => (
                <li key={`${item.type}-${i}`}>
                  <span className="ops2-activity__dot">
                    <Icon name={item.icon} size={14} />
                  </span>
                  <div className="ops2-activity__content">
                    <strong className="ops2-activity__title">{item.title}</strong>
                    <small className="ops2-activity__detail">{item.detail}</small>
                  </div>
                  {item.joined && (
                    <time className="ops2-activity__time">{item.joined}</time>
                  )}
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        {/* City distribution */}
        <SectionCard
          title="Top cities"
          subtitle="Where clinics and candidates are based"
          linkTo="/operations/candidates"
          className="ops2-card--cities"
        >
          <div className="ops2-card__body">
            {topCities.length === 0 ? (
              <EmptyState icon="pin" title="No location data" detail="Locations will show as profiles are added." />
            ) : (
              <div className="dash-bars">
                {topCities.map((city) => (
                  <BarRow
                    key={city.label}
                    label={city.label}
                    count={city.count}
                    max={maxCityCount}
                    color="var(--gold)"
                  />
                ))}
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      {/* ── Row 4: Specialty distribution + Vacancy breakdown + Application stats ── */}
      <div className="ops2-grid ops2-grid--3" style={{ marginTop: 16 }}>

        {/* Specialty breakdown */}
        <SectionCard
          title="Top specialties"
          subtitle="Candidates and vacancies"
          linkTo="/operations/candidates"
          className="ops2-card--specialties"
        >
          <div className="ops2-card__body">
            {topSpecialties.length === 0 ? (
              <EmptyState icon="badge" title="No specialty data" detail="Specialties will appear as candidates join." />
            ) : (
              <div className="dash-bars">
                {topSpecialties.map((s) => (
                  <BarRow
                    key={s.label}
                    label={s.label}
                    count={s.count}
                    max={maxSpecCount}
                    color="var(--violet)"
                  />
                ))}
              </div>
            )}
          </div>
        </SectionCard>

        {/* Vacancy status breakdown */}
        <SectionCard
          title="Vacancy status"
          subtitle="Live, draft and closed"
          linkTo="/operations/vacancies"
          linkLabel="View vacancies"
          className="ops2-card--vacancy"
        >
          <div className="ops2-card__body">
            <div className="dash-vacancy-visual">
              <div className="dash-vacancy-ring"><strong>{liveVacancies}</strong><span>live</span></div>
              <div className="dash-vacancy-legend">
                <span><i className="is-live" /> Live <strong>{liveVacancies}</strong></span>
                <span><i className="is-draft" /> Draft <strong>{draftVacancies}</strong></span>
                <span><i className="is-closed" /> Closed <strong>{closedVacancies}</strong></span>
              </div>
            </div>
            <div className="dash-bars">
              {vacancyBreakdown.map((v) => (
                <BarRow
                  key={v.label}
                  label={v.label}
                  count={v.count}
                  max={maxVCount}
                  color={v.color}
                />
              ))}
            </div>
            <div className="dash-vac-nums">
              <div className="dash-vac-num">
                <strong>{liveVacancies}</strong>
                <span>Live</span>
              </div>
              <div className="dash-vac-num">
                <strong>{draftVacancies}</strong>
                <span>Draft</span>
              </div>
              <div className="dash-vac-num">
                <strong>{closedVacancies}</strong>
                <span>Closed</span>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Application pipeline */}
        <SectionCard
          title="Application pipeline"
          subtitle="Current state of all submissions"
          linkTo="/operations/applications"
          linkLabel="View all"
          className="ops2-card--pipeline"
        >
          <div className="ops2-card__body">
            {appLoading ? (
              <EmptyState icon="file" title="Loading…" detail="" />
            ) : totalApplications === 0 ? (
              <EmptyState icon="file" title="No applications yet" detail="Applications will appear as candidates apply." />
            ) : (
              <div className="dash-pipeline">
                <div className="dash-pipeline__item">
                  <div className="dash-pipeline__icon dash-pipeline__icon--pending">
                    <Icon name="clock" size={15} />
                  </div>
                  <div className="dash-pipeline__copy">
                    <strong>{pendingApps}</strong>
                    <span>Pending review</span>
                  </div>
                </div>
                <div className="dash-pipeline__arrow"><Icon name="arrow" size={13} /></div>
                <div className="dash-pipeline__item">
                  <div className="dash-pipeline__icon dash-pipeline__icon--shared">
                    <Icon name="send" size={15} />
                  </div>
                  <div className="dash-pipeline__copy">
                    <strong>{sharedApps}</strong>
                    <span>Shared with clinics</span>
                  </div>
                </div>
                <div className="dash-pipeline__arrow"><Icon name="arrow" size={13} /></div>
                <div className="dash-pipeline__item">
                  <div className="dash-pipeline__icon dash-pipeline__icon--interview">
                    <Icon name="calendar" size={15} />
                  </div>
                  <div className="dash-pipeline__copy">
                    <strong>{scheduledApps}</strong>
                    <span>Interviews scheduled</span>
                  </div>
                </div>
                <div className="dash-pipeline__total">
                  <span>{totalApplications} total applications</span>
                </div>
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      {/* ── Row 5: Quick actions ── */}
      <div style={{ marginTop: 16 }}>
        <SectionCard title="Quick actions" subtitle="Jump into the most used desks" className="ops2-card--quick">
          <div className="ops2-quick">
            <Link to="/operations/clinics" className="ops2-quick-item">
              <span className="ops2-quick-item__icon ops2-quick-item__icon--gold">
                <Icon name="building" size={17} />
              </span>
              <div className="ops2-quick-item__copy">
                <strong>Manage clinics</strong>
                <small>Review profiles and verification status</small>
              </div>
              <span className="ops2-quick-item__arrow"><Icon name="arrow" size={14} /></span>
            </Link>
            <Link to="/operations/candidates" className="ops2-quick-item">
              <span className="ops2-quick-item__icon ops2-quick-item__icon--violet">
                <Icon name="users" size={17} />
              </span>
              <div className="ops2-quick-item__copy">
                <strong>Manage candidates</strong>
                <small>Check credentials, CVs and experience</small>
              </div>
              <span className="ops2-quick-item__arrow"><Icon name="arrow" size={14} /></span>
            </Link>
            <Link to="/operations/vacancies" className="ops2-quick-item">
              <span className="ops2-quick-item__icon ops2-quick-item__icon--teal">
                <Icon name="briefcase" size={17} />
              </span>
              <div className="ops2-quick-item__copy">
                <strong>Review vacancies</strong>
                <small>Moderate roles before they go live</small>
              </div>
              <span className="ops2-quick-item__arrow"><Icon name="arrow" size={14} /></span>
            </Link>
            <Link to="/operations/applications" className="ops2-quick-item">
              <span className="ops2-quick-item__icon ops2-quick-item__icon--coral">
                <Icon name="file" size={17} />
              </span>
              <div className="ops2-quick-item__copy">
                <strong>Review applications</strong>
                <small>Share candidate profiles with clinics</small>
              </div>
              <span className="ops2-quick-item__arrow"><Icon name="arrow" size={14} /></span>
            </Link>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
