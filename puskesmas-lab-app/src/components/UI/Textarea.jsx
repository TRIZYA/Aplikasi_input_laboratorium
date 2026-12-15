import { useId } from 'react'
import Field from './Field'

function Textarea({
  className = '',
  error,
  fieldClassName = '',
  helperText,
  id,
  label,
  name,
  ...props
}) {
  const generatedId = useId()
  const textareaId = id || name || generatedId
  const messageId = error ? `${textareaId}-error` : helperText ? `${textareaId}-help` : undefined
  const classes = ['ui-control', 'ui-control--textarea', error && 'ui-control--error', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Field id={textareaId} label={label} helperText={helperText} error={error} className={fieldClassName}>
      <textarea
        {...props}
        id={textareaId}
        name={name}
        className={classes}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={messageId}
      />
    </Field>
  )
}

export default Textarea
