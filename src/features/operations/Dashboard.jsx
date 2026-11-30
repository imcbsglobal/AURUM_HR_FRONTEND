import { Link } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import PageHeader from './components/PageHeader'
import StatCard from './components/StatCard'
import { ACTIVITY, GROWTH } from './config'
import { useOperations } from './store'

export default function Dashboard() {
  const { clinics, candidates, vacancies, pendingCount } = useOperations()
  const verified = clinics.filter((item) => item.status === 'Verified').length
  const pending = [
    ...clinics.filter((item) => item.status === 'Pending').map((item) => ({
      ...item, kind: 'clinic', title: item.name, detail: `${item.city} · ${item.contact}`,
    })),
      ...candidates.filter((item) => item.status === 'Pending').map((item) => ({
        ...item, kind: 'candidate', title: item.name, detail: `${item.specialty} · ${item.email}`,
      })),

  ].slice(0, 4)
  const maxGrowth = Math.max(...GROWTH.map((item) => item.value))

  return (
    <>
      <PageHeader
        eyebrow="Operations overview"
        title="Network overview"
        description="A live view of clinics, candidates and the work waiting on your desk."
        actions={
          <Link className="btn btn--brand btn--sm" to="/operations/clinics">
            Manage clinics
            <Icon name="arrow" size={15} />
          </Link>
        }
      />

      <section className="ops-stats" aria-label="Network statistics">
        <StatCard icon="building" label="Clinics" value={clinics.length} note={`${verified} verified`} tone="gold" />
        <StatCard icon="users" label="Candidates" value={candidates.length} note={`${candidates.filter((c) => c.status === 'Verified').length} verified`} tone="violet" />
        <StatCard icon="shieldCheck" label="Pending review" value={pendingCount} note="Clinics + candidates" tone="coral" />
        <StatCard icon="briefcase" label="Vacancies" value={vacancies.length} note="Across the network" tone="teal" />
      </section>

      <div className="ops-columns">
        <section className="ops-card">
          <div className="ops-card__head">
            <div>
              <h2>Network growth</h2>
              <p>New verified accounts, last six months</p>
            </div>
            <span className="ops-chip">+18% this month</span>
          </div>
          <div className="ops-chart" role="img" aria-label="Network growth chart">
            {GROWTH.map((item) => (
              <div className="ops-chart__col" key={item.label}>
                <span className="ops-chart__value">{item.value}</span>
                <div
                  className="ops-chart__bar"
                  style={{ height: `${Math.round((item.value / maxGrowth) * 100)}%` }}
                />
                <span className="ops-chart__label">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="ops-card">
          <div className="ops-card__head">
            <div>
              <h2>Needs your attention</h2>
              <p>Newest verification requests</p>
            </div>
            <Link className="ops-card__link" to="/operations/candidates">
              View candidates
              <Icon name="arrow" size={14} />
            </Link>
          </div>

          {pending.length === 0 ? (
            <div className="ops-empty">
              <Icon name="check" size={22} />
              <strong>Queue cleared</strong>
              <span>Every profile has been reviewed.</span>
            </div>
          ) : (
            <ul className="ops-mini-list">
              {pending.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <span className={`ops-mini-list__icon ops-mini-list__icon--${item.kind}`}>
                    <Icon name={item.kind === 'clinic' ? 'building' : 'badge'} size={16} />
                  </span>
                  <span className="ops-mini-list__text">
                    <strong>{item.title}</strong>
                    <small>{item.detail}</small>
                  </span>
                  <Link
                    className="ops-btn ops-btn--small"
                    to={item.kind === 'clinic' ? '/operations/clinics' : '/operations/candidates'}
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="ops-columns ops-columns--bottom">
        <section className="ops-card">
          <div className="ops-card__head">
            <div>
              <h2>Recent activity</h2>
              <p>What changed across the network</p>
            </div>
          </div>
          <ul className="ops-activity">
            {ACTIVITY.map((item) => (
              <li key={item.title}>
                <span className="ops-activity__icon">
                  <Icon name={item.icon} size={15} />
                </span>
                <span className="ops-activity__text">
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </span>
                <time>{item.time}</time>
              </li>
            ))}
          </ul>
        </section>

        <section className="ops-card">
          <div className="ops-card__head">
            <div>
              <h2>Quick actions</h2>
              <p>Jump into the most used desks</p>
            </div>
          </div>
          <div className="ops-quick">
            <Link to="/operations/clinics">
              <Icon name="building" size={18} />
              <span>
                <strong>Manage clinics</strong>
                <small>Review profiles and verification</small>
              </span>
              <Icon name="arrow" size={15} />
            </Link>
            <Link to="/operations/candidates">
              <Icon name="users" size={18} />
              <span>
                <strong>Manage candidates</strong>
                <small>Check credentials and experience</small>
              </span>
              <Icon name="arrow" size={15} />
            </Link>
            <Link to="/operations/vacancies">
              <Icon name="briefcase" size={18} />
              <span>
                <strong>Review vacancies</strong>
                <small>Moderate roles before they go live</small>
              </span>
              <Icon name="arrow" size={15} />
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
