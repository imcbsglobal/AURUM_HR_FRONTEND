export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="ops2-page-head">
      <div>
        {eyebrow && <span className="ops2-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="ops2-page-head__actions">{actions}</div>}
    </header>
  )
}
