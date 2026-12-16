function Field({ children, className = '', error, helper, helperText, htmlFor, id, label, optional = false }) {
  const fieldId = htmlFor || id
  const classes = ['ui-field', className].filter(Boolean).join(' ')
  const help = helper || helperText

  return (
    <div className={classes}>
      {label && (
        <label className="ui-field__label" htmlFor={fieldId}>
          {label}
          {optional && <span className="ui-field__optional"> (opsional)</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="ui-field__message ui-field__message--error" id={fieldId ? `${fieldId}-error` : undefined}>
          {error}
        </span>
      ) : help ? (
        <span className="ui-field__message" id={fieldId ? `${fieldId}-help` : undefined}>{help}</span>
      ) : null}
    </div>
  )
}

export default Field
