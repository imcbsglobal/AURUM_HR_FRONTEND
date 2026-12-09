import Icon from '../../../components/ui/Icon'

export default function Field({ field, value, onChange, showPass, onTogglePass, error, locked = false }) {
  const id = `f-${field.name}`

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {field.label}
      </label>
      <div className={`field__control${error ? ' is-invalid' : ''}${locked ? ' is-locked' : ''}`} title={locked ? 'This value was provided by Google and cannot be changed.' : undefined}>
        {field.icon && <Icon name={field.icon} size={17} />}

        {field.select ? (
          <>
            <select
              id={id}
              name={field.name}
              value={value}
              onChange={onChange}
              className={value ? undefined : 'is-placeholder'}
            >
              <option value="" disabled>
                {field.placeholder}
              </option>
              {field.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <Icon name="chevron" size={16} className="field__chev" />
          </>
        ) : (
          <input
            id={id}
            name={field.name}
            type={field.type === 'password' && showPass ? 'text' : field.type}
            value={value}
            onChange={onChange}
            placeholder={field.placeholder}
            autoComplete={field.autoComplete}
            disabled={locked}
            readOnly={locked}
            aria-disabled={locked}
          />
        )}

        {field.type === 'password' && (
          <button
            type="button"
            className="field__toggle"
            aria-label={showPass ? 'Hide password' : 'Show password'}
            aria-pressed={showPass}
            onClick={onTogglePass}
          >
            <Icon name="eye" size={17} />
          </button>
        )}
      </div>
      {error ? <span className="field__hint field__hint--error">{error}</span> : null}
      {!error && field.hint && <span className="field__hint">{field.hint}</span>}
    </div>
  )
}
