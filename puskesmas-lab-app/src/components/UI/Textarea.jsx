import { useId } from 'react'
import Field from './Field'

function Textarea({
  className = '',
  error,
  fieldClassName = '',
  helper,
  helperText,
  id,
  label,
  name,
  optional = false,
  ...props
}) {
  const generatedId = useId()
  const textareaId = id || name || generatedId
  const help = helper || helperText
  const messageId = error ? `${textareaId}-error` : help ? `${textareaId}-help` : undefined
  const classes = ['ui-control', 'ui-control--textarea', error && 'ui-control--error', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Field id={textareaId} label={label} helper={help} error={error} optional={optional} className={fieldClassName}>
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
