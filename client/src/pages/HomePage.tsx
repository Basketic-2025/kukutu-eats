import { useMemo } from 'react'
import { MotionConfig, motion } from 'framer-motion'
import { ArrowRight, Flame, Leaf, Sparkles } from 'lucide-react'
import { ParallaxBanner, ParallaxBannerLayer } from 'react-scroll-parallax'
import { Link, useNavigate } from 'react-router-dom'

import { useMenu } from '../hooks/useMenuData'
import { useSiteContent } from '../hooks/useSiteContent'
import { NoodleHero } from '../components/hero/NoodleHero'
import { MenuCard } from '../components/menu/MenuCard'

const featureTiles = [
  {
    icon: <Flame className="h-6 w-6" />,
    title: 'Fire meets umami',
    body: 'Char on the wok, depth in the broth. Every bowl layered with Kenyan heat and Tokyo precision.'
  },
  {
    icon: <Leaf className="h-6 w-6" />,
    title: 'Locally sourced goodness',
    body: 'Daily market greens, free-range proteins, and seasonal fruits keep flavours bright and ethical.'
  },
  {
    icon: <Sparkles className="h-6 w-6" />,
    title: 'Micro-joy built in',
    body: 'From molten mochi desserts to shimmering garnish sparkles, each detail is engineered for delight.'
  }
]

const highlightPoints = [
  '24-hour simmered broths',
  'Vegan and gluten-free friendly',
  'Nairobi-wide delivery tracking'
]

export default function HomePage() {
  const navigate = useNavigate()
  const { data: site } = useSiteContent()
  const { data: menu } = useMenu()

  const featured = useMemo(() => (menu ?? []).slice(0, 4), [menu])
  const dealItems = useMemo(() => (menu ?? []).filter((item) => item.price <= 650 && item.category !== 'drinks').slice(0, 4), [menu])

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.45, ease: 'easeOut' }}>
      <div className="space-y-24 pb-24">
        <section className="relative mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8 lg:pt-20">
          <div className="grid gap-10 lg:grid-cols-[1.1fr,1fr] lg:items-center">
            <div className="space-y-6">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand"
              >
                Nairobi&apos;s boldest delivery bowls
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl font-semibold leading-tight text-charcoal sm:text-5xl lg:text-6xl"
              >
                Your cravings, delivered in under 45 minutes.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-xl text-base text-slate-600 sm:text-lg"
              >
                Fermented broths simmering overnight. Hand-tossed noodles. Street-food energy, plated with studio-level precision. KUKUKU EATS fuses Kenyan soul and Asian technique for unstoppable comfort food.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => navigate('/menu')}
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lifted transition hover:bg-brand-dark"
                >
                  Order delivery <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <ul className="flex flex-wrap gap-4 text-sm text-slate-500">
                  {highlightPoints.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <span className="text-brand">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
            <NoodleHero />
          </div>
        </section>

        <ParallaxBanner className="mx-auto h-[360px] max-w-6xl overflow-hidden rounded-4xl shadow-lifted">
          <ParallaxBannerLayer
            image="https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=2000&q=80"
            speed={-18}
            scale={[1.12, 1.35]}
            shouldAlwaysCompleteAnimation
            expanded
          />
          <ParallaxBannerLayer
            speed={-12}
            className="absolute inset-0 bg-gradient-to-br from-charcoal/85 via-charcoal/55 to-transparent"
            expanded
          />
          <ParallaxBannerLayer speed={-4} translateY={[24, -12]} shouldAlwaysCompleteAnimation>
            <div className="flex h-full flex-col justify-center gap-4 p-10 text-parchment backdrop-blur-[1px]">
              <motion.h2
                className="text-3xl font-semibold sm:text-4xl"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {site?.heroHeadline ?? 'Crave-worthy comfort, engineered for delivery.'}
              </motion.h2>
              <motion.p
                className="max-w-2xl text-sm sm:text-base"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
              >
                {site?.heroSubheadline ?? 'From sukuma goma to glazed salmon, every bowl is tuned for travel�arriving glossy, hot, and ready to wow.'}
              </motion.p>
            </div>
          </ParallaxBannerLayer>
        </ParallaxBanner>

        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-semibold text-charcoal sm:text-4xl">Why Nairobi is obsessed</h2>
          <p className="mt-2 max-w-2xl text-base text-slate-600">
            We&apos;re fanatical about the little things: crispy aromatics, broth clarity, noodle bounce, dessert sugar-crack. So you can be fanatical about every bite.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {featureTiles.map((tile) => (
              <motion.article
                key={tile.title}
                className="rounded-3xl bg-white p-6 shadow-lifted transition hover:-translate-y-1 hover:shadow-xl"
                whileHover={{ y: -4 }}
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  {tile.icon}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-charcoal">{tile.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{tile.body}</p>
              </motion.article>
            ))}
          </div>
        </section>

        {dealItems.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h2 className="text-3xl font-semibold text-charcoal sm:text-4xl">Bundle deals under KES 650</h2>
                <p className="mt-2 max-w-2xl text-base text-slate-600">
                  Snack bundles, bao duos, and wings engineered for sharing (or not sharing).
                </p>
              </div>
              <Link to="/menu" className="hidden rounded-full border border-brand/40 px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand/10 lg:inline-flex">
                See all deals
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {dealItems.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-3xl font-semibold text-charcoal sm:text-4xl">Chef&apos;s favourites this week</h2>
              <p className="mt-2 max-w-2xl text-base text-slate-600">
                Rotating weekly highlights tuned for the weather. Warm bowls, icy sips, and late-night sweets.
              </p>
            </div>
            <Link to="/menu" className="hidden rounded-full border border-brand/40 px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand/10 lg:inline-flex">
              Explore full menu
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {featured.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl rounded-4xl bg-white px-4 py-16 shadow-lifted sm:px-6 lg:flex lg:items-center lg:px-8">
          <div className="lg:w-2/3">
            <h2 className="text-3xl font-semibold text-charcoal sm:text-4xl">Ready when you are.</h2>
            <p className="mt-2 text-base text-slate-600">
              Schedule your drop-off up to five days ahead or go ASAP. Our riders stage your order in thermal pods so your ramen never gets soggy and your salad stays crisp.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-charcoal">
              <li className="flex items-center gap-2">
                <span className="text-brand">•</span>
                <span>Rider tracking with realtime SMS updates</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-brand">•</span>
                <span>Eco packaging that holds up on Nairobi roads</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-brand">•</span>
                <span>Support crew on WhatsApp for tweaks mid-delivery</span>
              </li>
            </ul>
          </div>
          <div className="mt-8 flex flex-col gap-3 lg:ml-auto lg:mt-0">
            <button
              onClick={() => navigate('/checkout')}
              className="inline-flex items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lifted transition hover:bg-brand-dark"
            >
              Build my delivery plan
            </button>
            <Link className="inline-flex items-center justify-center rounded-full border border-brand/40 px-6 py-3 text-sm font-semibold text-brand transition hover:bg-brand/10" to="/delivery">
              View delivery zones
            </Link>
          </div>
        </section>
      </div>
    </MotionConfig>
  )
}
