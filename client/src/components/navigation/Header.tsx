import { Menu as HeadlessMenu, Transition } from '@headlessui/react'
import toast from 'react-hot-toast'
import { Menu, ShoppingBag, UserCircle2, Moon, Sun } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

import { useAuth } from '../../features/auth/AuthProvider'
import { AuthDialog } from '../../features/auth/AuthDialog'
import { useCartCount } from '../../stores/cartStore'

const navLinks = [
  { label: 'Menu', to: '/menu' },
  { label: 'About', to: '/about' },
  { label: 'Food Safety', to: '/hygiene' },
  { label: 'Delivery info', to: '/delivery' },
  { label: 'Contact', to: '/contact' }
]

const activeClass = 'text-brand'
const baseLinkClass = 'text-sm font-medium transition hover:text-brand'

export const Header = () => {
  const { user, logout, isLoading } = useAuth()
  const cartCount = useCartCount()
  const navigate = useNavigate()
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(() => {
    if (typeof document === 'undefined') return false
    return document.documentElement.classList.contains('dark')
  })

  const toggleTheme = () => {
    const root = document.documentElement
    const next = !isDark
    setIsDark(next)
    if (next) root.classList.add('dark')
    else root.classList.remove('dark')
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {}
  }

  const closeAuth = () => setIsAuthOpen(false)

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="group flex items-center gap-3 text-xl font-extrabold tracking-tight">
            <img src={new URL('../../assets/logo-circle.svg', import.meta.url).href} alt="Kukuku Eats" className="h-10 w-10 rounded-full shadow-lg ring-1 ring-black/5 transition group-hover:scale-105" />
            <span className="bg-gradient-to-r from-charcoal via-brand to-amber-500 bg-clip-text text-transparent transition group-hover:from-brand group-hover:via-amber-500 group-hover:to-orange-400 dark:from-white dark:via-amber-400 dark:to-orange-300">
              KUKUKU EATS
            </span>
          </Link>
          <nav className="hidden items-center gap-5 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `${baseLinkClass} ${isActive ? activeClass : 'text-slate-600'}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="inline-flex rounded-full bg-white p-2 text-charcoal shadow-sm ring-1 ring-charcoal/10 transition hover:bg-brand/10 dark:bg-slate-800 dark:text-slate-100 dark:ring-white/10"
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            onClick={() => navigate('/account')}
            className="hidden rounded-full bg-charcoal px-5 py-2 text-sm font-semibold text-white shadow-lifted transition hover:bg-brand lg:inline-flex"
          >
            Track Order
          </button>

          <button
            onClick={() => navigate('/cart')}
            className="relative hidden rounded-full bg-white/70 px-3 py-2 text-sm font-semibold text-charcoal shadow-sm ring-1 ring-charcoal/10 transition hover:bg-brand/10 lg:inline-flex"
          >
            <ShoppingBag className="mr-2 h-4 w-4" /> Cart
            {cartCount > 0 && (
              <span className="ml-2 inline-flex h-5 min-w-[1.5rem] items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <HeadlessMenu as="div" className="relative inline-flex text-left">
              <HeadlessMenu.Button className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-medium text-charcoal shadow-sm ring-1 ring-charcoal/10 transition hover:bg-brand/10">
                <UserCircle2 className="h-5 w-5" />
                <span>{user?.name ? user.name.split(' ')[0] : 'User'}</span>
              </HeadlessMenu.Button>
              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <HeadlessMenu.Items className="absolute right-0 mt-2 w-48 overflow-hidden rounded-2xl bg-white py-2 shadow-xl ring-1 ring-slate-100">
                  <HeadlessMenu.Item>
                    {({ active }) => (
                      <button
                        onClick={() => navigate('/account')}
                        className={`block w-full px-4 py-2 text-left text-sm ${active ? 'bg-brand/10 text-brand' : 'text-charcoal'}`}
                      >
                        My account
                      </button>
                    )}
                  </HeadlessMenu.Item>
                  {user.role === 'admin' && (
                    <HeadlessMenu.Item>
                      {({ active }) => (
                        <button
                          onClick={() => navigate('/admin')}
                          className={`block w-full px-4 py-2 text-left text-sm ${active ? 'bg-brand/10 text-brand' : 'text-charcoal'}`}
                        >
                          Admin dashboard
                        </button>
                      )}
                    </HeadlessMenu.Item>
                  )}
                  <HeadlessMenu.Item>
                    {({ active }) => (
                      <button
                        onClick={async () => {
                          await logout()
                          toast.success('Signed out – see you soon!')
                        }}
                        className={`block w-full px-4 py-2 text-left text-sm ${active ? 'bg-brand/10 text-brand' : 'text-charcoal'}`}
                      >
                        Sign out
                      </button>
                    )}
                  </HeadlessMenu.Item>
                </HeadlessMenu.Items>
              </Transition>
            </HeadlessMenu>
          ) : (
            <button
              disabled={isLoading}
              onClick={() => setIsAuthOpen(true)}
              className="hidden rounded-full border border-charcoal/10 px-4 py-2 text-sm font-semibold text-charcoal shadow-sm transition hover:border-brand hover:text-brand lg:inline-flex"
            >
              {isLoading ? 'Loading…' : 'Sign in'}
            </button>
          )}

          <button
            className="inline-flex rounded-full bg-white p-2 text-charcoal shadow-sm ring-1 ring-charcoal/10 transition hover:bg-brand/10 lg:hidden"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="lg:hidden">
          <div className="space-y-1 border-t border-slate-200 bg-white px-4 py-4">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isActive ? 'bg-brand/10 text-brand' : 'text-slate-600 hover:bg-brand/10 hover:text-brand'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                navigate('/cart')
              }}
              className="flex w-full items-center justify-between rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-charcoal"
            >
              Cart
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-[1.5rem] items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
            {!user && (
              <button
                className="w-full rounded-xl border border-brand px-3 py-2 text-sm font-semibold text-brand"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setIsAuthOpen(true)
                }}
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      )}

      <AuthDialog isOpen={isAuthOpen} onClose={closeAuth} />
    </header>
  )
}
