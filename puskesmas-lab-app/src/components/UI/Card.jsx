function Card({ as: Element = 'section', children, className = '', ...props }) {
  const classes = ['ui-card', className].filter(Boolean).join(' ')

  return (
    <Element {...props} className={classes}>
      {children}
    </Element>
  )
}

export default Card
