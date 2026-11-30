import Icon from '../../../components/ui/Icon'

export default function StatCard({ icon, label, value, note, tone = 'brand' }) {
  return (
    <article className={`ops-stat ops-stat--${tone}`}>
      <span className="ops-stat__icon">
        <Icon name={icon} size={19} />
      </span>
      <span className="ops-stat__label">{label}</span>
      <strong className="ops-stat__value">{value}</strong>
      <span className="ops-stat__note">{note}</span>
    </article>
  )
}
