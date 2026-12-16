import { useId } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import Field from './Field'

function Select({
  children,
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
  const selectId = id || name || generatedId
  const help = helper || helperText
  const messageId = error ? `${selectId}-error` : help ? `${selectId}-help` : undefined
  const classes = ['ui-control', 'ui-control--select', error && 'ui-control--error', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Field id={selectId} label={label} helper={help} error={error} optional={optional}>
      <div className="ui-control-shell">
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
        <span className="ui-control-affix" aria-hidden="true">
          <FiChevronDown />
        </span>
      </div>
    </Field>
  )
}

export default Select
