import { FiUser } from 'react-icons/fi'

function Avatar({ decorative = false, name, photo, size = 'small' }) {
  const initials = String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <span
      className={`ui-avatar ui-avatar--${size}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name ? `Foto profil ${name}` : 'Avatar pengguna'}
      aria-hidden={decorative ? 'true' : undefined}
    >
      {photo ? <img src={photo} alt="" /> : initials || <FiUser aria-hidden="true" />}
    </span>
  )
}

export default Avatar
