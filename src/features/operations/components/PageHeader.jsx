export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="ops-page-head">
      <div>
        {eyebrow && <span className="ops-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="ops-page-head__actions">{actions}</div>}
    </header>
  )
}
