import { Link } from 'react-router-dom'

import { useSiteContent } from '../../hooks/useSiteContent'

export const Footer = () => {
  const { data: site } = useSiteContent()

  return (
    <footer className="mt-16 bg-charcoal text-parchment dark:bg-slate-900 dark:text-slate-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <h3 className="text-lg font-semibold">KUKUKU EATS</h3>
          <p className="mt-3 text-sm text-parchment/80">
            Your cravings, delivered with bold Kenyan-Asian energy. Slow-fermented broths, wok-seared goodness, and desserts that dance.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-parchment/60">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="transition hover:text-brand-light" to="/menu">Menu</Link></li>
            <li><Link className="transition hover:text-brand-light" to="/about">About</Link></li>
            <li><Link className="transition hover:text-brand-light" to="/delivery">Delivery info</Link></li>
            <li><Link className="transition hover:text-brand-light" to="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-parchment/60">Visit</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <p className="font-semibold">Westlands Branch</p>
              <p className="text-parchment/70">123 Waiyaki Way</p>
              <p className="text-parchment/70">Nairobi, Kenya</p>
            </li>
            <li>
              <p className="font-semibold">Kilimani Kitchen</p>
              <p className="text-parchment/70">45 Argwings Kodhek Rd</p>
              <p className="text-parchment/70">Nairobi, Kenya</p>
            </li>
            <li>
              <p className="font-semibold">Karen Outlet</p>
              <p className="text-parchment/70">Karen Hub Mall, Ground Floor</p>
              <p className="text-parchment/70">Karen, Nairobi</p>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-parchment/60">Stay in touch</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>{site?.contactEmail ?? 'hello@kukukueats.com'}</li>
            <li>{site?.contactPhone ?? '+254 711 555 555'}</li>
            <li>Instagram · TikTok · Threads</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-parchment/60 dark:border-white/5 dark:text-slate-400">
        © {new Date().getFullYear()} KUKUKU EATS. Crafted in Nairobi with love and chilli oil.
      </div>
    </footer>
  )
}
