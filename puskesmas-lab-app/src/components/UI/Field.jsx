import { FiAlertCircle } from 'react-icons/fi'

function Field({ children, className = '', error, helperText, id, label }) {
  const classes = ['ui-field', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      {label && <label className="ui-field__label" htmlFor={id}>{label}</label>}
      {children}
      {error ? (
        <span className="ui-field__message ui-field__message--error" id={id ? `${id}-error` : undefined} aria-live="polite">
          <FiAlertCircle aria-hidden="true" />
          {error}
        </span>
      ) : helperText ? (
        <span className="ui-field__message" id={id ? `${id}-help` : undefined}>{helperText}</span>
      ) : null}
    </div>
  )
}

export default Field
