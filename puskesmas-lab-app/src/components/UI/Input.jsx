import { useId } from 'react'
import Field from './Field'

function Input({
  className = '',
  error,
  helper,
  helperText,
  id,
  label,
  name,
  optional = false,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || name || generatedId
  const help = helper || helperText
  const messageId = error ? `${inputId}-error` : help ? `${inputId}-help` : undefined
  const classes = ['ui-control', error && 'ui-control--error', className].filter(Boolean).join(' ')

  return (
    <Field id={inputId} label={label} helper={help} error={error} optional={optional}>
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
