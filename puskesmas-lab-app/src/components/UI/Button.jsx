function Button({
  children,
  className = '',
  disabled = false,
  icon,
  loading = false,
  variant = 'secondary',
  ...props
}) {
  const classes = ['ui-button', `ui-button--${variant}`, className].filter(Boolean).join(' ')

  return (
    <button
      {...props}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <span className="ui-button__spinner" aria-hidden="true" />
      ) : icon ? (
        <span className="ui-button__icon" aria-hidden="true">{icon}</span>
      ) : null}
      {children}
    </button>
  )
}

export default Button
