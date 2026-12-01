import Icon from '../../../components/ui/Icon'

export default function StatCard({ icon, label, value, note, tone = 'violet' }) {
  return (
    <article className={`ops2-stat ops2-stat--${tone}`}>
      <div className="ops2-stat__accent" />
      <div className="ops2-stat__icon-wrap">
        <Icon name={icon} size={18} />
      </div>
      <span className="ops2-stat__label">{label}</span>
      <strong className="ops2-stat__value">{value}</strong>
      <span className="ops2-stat__note">{note}</span>
    </article>
  )
}
