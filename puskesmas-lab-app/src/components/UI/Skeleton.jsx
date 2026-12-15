function Skeleton({ className = '', rows = 1, variant = 'line' }) {
  const classes = ['ui-skeleton', `ui-skeleton--${variant}`, className].filter(Boolean).join(' ')

  return (
    <div className={classes} role="status" aria-label="Memuat data">
      {Array.from({ length: rows }, (_, index) => (
        <span className="ui-skeleton__line" key={index} />
      ))}
    </div>
  )
}

export default Skeleton
