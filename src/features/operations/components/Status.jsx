export default function Status({ value }) {
  const key = String(value || '').toLowerCase().replace(/[^a-z]/g, '')
  return <span className={`ops2-status ops2-status--${key}`}>{value}</span>
}
