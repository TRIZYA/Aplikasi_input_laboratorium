import { useId } from 'react'
import Field from './Field'

function Input({
  className = '',
  error,
  helperText,
  id,
  label,
  name,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || name || generatedId
  const messageId = error ? `${inputId}-error` : helperText ? `${inputId}-help` : undefined
  const classes = ['ui-control', error && 'ui-control--error', className].filter(Boolean).join(' ')

  return (
    <Field id={inputId} label={label} helperText={helperText} error={error}>
      <input
        {...props}
        id={inputId}
        name={name}
        className={classes}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={messageId}
      />
    </Field>
  )
}

export default Input
