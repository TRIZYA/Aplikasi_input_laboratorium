import { useState } from 'react'
import { FiSearch, FiX } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import logoMark from '../../assets/logo-mark.svg'
import Avatar from '../UI/Avatar'

function TopNav({
  displayName,
  displayPhoto,
  displayUsername,
  isActiveLink,
  items,
  notificationControl,
  onOpenProfile,
  roleLabel,
}) {
  const [query, setQuery] = useState('')
  const [moreOpen, setMoreOpen] = useState(false)
  const primaryItems = items.slice(0, 4)
  const overflowItems = items.slice(4)
  const searchResults = query.trim()
    ? items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()))
    : []
  const hasOverflowActive = overflowItems.some((item) => isActiveLink(item.path))

  const renderLink = (item, className = 'top-nav__link') => (
    <Link
      key={item.path}
      to={item.path}
      className={`${className}${isActiveLink(item.path) ? ' is-active' : ''}`}
      aria-current={isActiveLink(item.path) ? 'page' : undefined}
      onClick={() => {
        setQuery('')
        setMoreOpen(false)
      }}
    >
      {item.label}
    </Link>
  )

  return (
    <header className="top-nav">
      <Link className="top-nav__brand" to="/" aria-label="Lab Puskesmas, beranda">
        <img src={logoMark} alt="" />
        <span>
          <strong>Lab Puskesmas</strong>
          <small>Sistem Laboratorium</small>
        </span>
      </Link>

      <nav className="top-nav__tabs" aria-label="Navigasi utama">
        {primaryItems.map((item) => renderLink(item))}
        {overflowItems.length > 0 && (
          <div className="top-nav__more">
            <button
              type="button"
              className={`top-nav__more-trigger${hasOverflowActive ? ' is-active' : ''}`}
              aria-expanded={moreOpen}
              aria-haspopup="true"
              onClick={() => setMoreOpen((open) => !open)}
            >
              Lainnya
            </button>
            {moreOpen && (
              <div className="top-nav__menu" role="menu">
                {overflowItems.map((item) => renderLink(item, 'top-nav__menu-link'))}
              </div>
            )}
          </div>
        )}
      </nav>

      <div className="top-nav__actions">
        <div className="top-nav__search">
          <FiSearch aria-hidden="true" />
          <input
            aria-label="Cari menu"
            autoComplete="off"
            placeholder="Cari menu"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" className="top-nav__search-clear" aria-label="Bersihkan pencarian" onClick={() => setQuery('')}>
              <FiX aria-hidden="true" />
            </button>
          )}
          {searchResults.length > 0 && (
            <div className="top-nav__search-results" role="listbox" aria-label="Hasil pencarian menu">
              {searchResults.map((item) => renderLink(item, 'top-nav__search-result'))}
            </div>
          )}
        </div>

        {notificationControl}

        <button type="button" className="top-nav__profile" onClick={onOpenProfile} aria-label={`Buka profil ${displayName}`}>
          <Avatar photo={displayPhoto} name={displayName} decorative />
          <span className="top-nav__profile-identity">
            <strong>{displayName}</strong>
            <small>{displayUsername}</small>
            <small>{roleLabel}</small>
          </span>
        </button>
      </div>

      <div className="top-nav__mobile-greeting">Halo, {displayName}</div>
    </header>
  )
}

export default TopNav
