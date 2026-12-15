import { Link } from 'react-router-dom'
import { navIcons } from './navIcons'

function BottomNav({ isActiveLink, items }) {
  return (
    <nav className="bottom-nav" aria-label="Navigasi utama">
      {items.slice(0, 5).map((item) => {
        const Icon = navIcons[item.path]
        const active = isActiveLink(item.path)

        return (
          <Link
            key={item.path}
            to={item.path}
            className={`bottom-nav__item${active ? ' is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
            aria-label={item.label}
            title={item.label}
          >
            {Icon && <Icon aria-hidden="true" />}
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export default BottomNav
