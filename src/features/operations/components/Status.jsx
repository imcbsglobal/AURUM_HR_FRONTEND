export default function Status({ value }) {
  const key = String(value || '').toLowerCase().replace(/[^a-z]/g, '')
  return <span className={`ops-status ops-status--${key}`}>{value}</span>
}
