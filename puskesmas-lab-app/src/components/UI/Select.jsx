import { useId } from 'react'
import Field from './Field'

function Select({
  children,
  className = '',
  error,
  helperText,
  id,
  label,
  name,
  ...props
}) {
  const generatedId = useId()
  const selectId = id || name || generatedId
  const messageId = error ? `${selectId}-error` : helperText ? `${selectId}-help` : undefined
  const classes = ['ui-control', 'ui-control--select', error && 'ui-control--error', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Field id={selectId} label={label} helperText={helperText} error={error}>
      <select
        {...props}
        id={selectId}
        name={name}
        className={classes}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={messageId}
      >
        {children}
      </select>
    </Field>
  )
}

export default Select
