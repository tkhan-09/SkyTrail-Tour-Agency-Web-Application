import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const [menuOpen, setMenuOpen]   = useState(false)
  const [scrolled, setScrolled]   = useState(false)
  const navigate = useNavigate()

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menu on route change
  const close = () => setMenuOpen(false)

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'text-primary-700'
        : 'text-stone-600 hover:text-primary-700'
    }`

  return (
    <header
      className={`sticky top-0 z-50 bg-white/95 backdrop-blur-sm transition-shadow duration-200 ${
        scrolled ? 'shadow-md' : 'border-b border-stone-100'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* ── Logo ─────────────────────────────────────────── */}
        <Link
          to="/"
          onClick={close}
          className="flex items-center gap-2 group"
        >
          <span className="text-2xl select-none">✈</span>
          <span className="font-display font-bold text-xl text-primary-700 tracking-tight">
            Sky<span className="text-accent-500">Trail</span>
          </span>
        </Link>

        {/* ── Desktop Nav ───────────────────────────────────── */}
        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/"       end className={navLinkClass}>Home</NavLink>
          <NavLink to="/tours"  className={navLinkClass}>Tours</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>Dashboard</NavLink>
          )}
        </nav>

        {/* ── Desktop Auth ──────────────────────────────────── */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {/* My Bookings */}
              <NavLink
                to="/my-bookings"
                className="text-sm font-medium text-stone-600 hover:text-primary-700 transition-colors"
              >
                My Bookings
              </NavLink>

              {/* User chip */}
              <div className="flex items-center gap-2 pl-3 border-l border-stone-200">
                <div className="w-8 h-8 rounded-full bg-primary-700 flex items-center justify-center text-white text-xs font-semibold select-none">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-stone-700 max-w-[120px] truncate">
                  {user.name}
                </span>
              </div>

              {/* Logout */}
              <button
                onClick={logout}
                className="text-sm font-medium text-stone-500 hover:text-red-500 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn-outline py-2 px-4 text-sm">Login</Link>
              <Link to="/register" className="btn-primary py-2 px-4 text-sm">Register</Link>
            </>
          )}
        </div>

        {/* ── Mobile Hamburger ──────────────────────────────── */}
        <button
          onClick={() => setMenuOpen(o => !o)}
          className="md:hidden p-2 rounded-lg text-stone-600 hover:bg-stone-100 transition-colors"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* ── Mobile Menu ───────────────────────────────────────── */}
      {menuOpen && (
        <div className="md:hidden border-t border-stone-100 bg-white px-4 py-4 space-y-1">
          {[
            { to: '/',           label: 'Home',        end: true },
            { to: '/tours',      label: 'Tours' },
            { to: '/contact',    label: 'Contact' },
            ...(isAdmin ? [{ to: '/admin', label: 'Dashboard' }] : []),
            ...(isAuthenticated ? [{ to: '/my-bookings', label: 'My Bookings' }] : []),
          ].map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={close}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-stone-600 hover:bg-stone-50'
                }`
              }
            >
              {label}
            </NavLink>
          ))}

          <div className="pt-3 border-t border-stone-100 space-y-2">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2">
                  <div className="w-7 h-7 rounded-full bg-primary-700 flex items-center justify-center text-white text-xs font-semibold">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-stone-700">{user.name}</span>
                </div>
                <button
                  onClick={() => { logout(); close() }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link to="/login"    onClick={close} className="btn-outline flex-1 text-center text-sm py-2">Login</Link>
                <Link to="/register" onClick={close} className="btn-primary flex-1 text-center text-sm py-2">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
