import { motion } from 'framer-motion'
import { useSiteContent } from '../hooks/useSiteContent'

const pressLogos = [
  {
    name: 'The Daily Nation',
    logo: 'https://dummyimage.com/240x80/ced4da/333333&text=Daily+Nation',
    url: '#'
  },
  {
    name: 'The Standard',
    logo: 'https://dummyimage.com/240x80/e9ecef/333333&text=The+Standard',
    url: '#'
  },
  {
    name: 'Business Daily',
    logo: 'https://dummyimage.com/240x80/f8f9fa/333333&text=Business+Daily',
    url: '#'
  }
]

export default function AboutPage() {
  const { data: site, isLoading, error } = useSiteContent()

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-lg text-slate-600">Loading...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold text-charcoal">Unable to load content</h1>
        <p className="mt-2 text-slate-600">Please try again later.</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand/10 via-rose-50 to-amber-50 p-6 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl">Our Story</h1>
          <p className="mt-3 max-w-2xl text-slate-600">Crafted in Nairobi: ramen broths, wok‑tossed greens, and tropical desserts—made to travel beautifully.</p>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-rose-200/40 blur-2xl" />
      </div>

      <section className="mb-12 mt-10">
        <h2 className="mb-6 text-2xl font-semibold text-charcoal">Kitchen & craft</h2>
        <div className="aspect-video overflow-hidden rounded-2xl">
          <img
            src="https://images.unsplash.com/photo-1551218808-94e220e084d2?q=80&w=1600&auto=format&fit=crop"
            alt="KUKUKU EATS kitchen team"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="mt-8 prose prose-slate max-w-none">
          <p>
            KUKUKU EATS began as an after-service staff meal obsession: rich ramen broths spiked
            with pili pili, charred nyama folded into bao, and pineapple sorbets kissed with
            coconut shavings. We decided Nairobi deserved the same late-night comfort, delivered
            with polish.
          </p>
          <p>
            Our kitchen lab slow-ferments stocks for 24 hours, wok-tosses vegetables in carbon
            steel, and finishes desserts with blowtorched drama. Farmers in Limuru, Makueni, and
            Naivasha keep us stocked with seasonal produce, while our beverage team cold-brews
            chai into nitro cascades.
          </p>
          <blockquote>
            "Every bowl we serve is a story of tradition meeting innovation, and every customer is
            part of our growing family." - Chef Sarah
          </blockquote>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-semibold text-charcoal">Meet Our Team</h2>
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <img
              src="/images/chef-sarah.jpg"
              alt="Chef Sarah Kamau"
              className="rounded-lg"
            />
          </div>
          <div className="prose prose-slate">
            <p>
              With over 15 years of culinary experience across three continents, our team brings
              a wealth of knowledge and passion to KUKUKU EATS. Our journey includes training under
              renowned ramen masters in Tokyo and working in prestigious kitchens in Singapore.
            </p>
            <p>
              Today, we lead our kitchen with a commitment to quality, innovation, and
              sustainability. Our dedication to sourcing local ingredients and supporting Kenyan
              farmers has made KUKUKU EATS a leader in sustainable restaurant practices.
            </p>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="mb-8 text-2xl font-semibold text-charcoal">Featured In</h2>
        <div className="grid grid-cols-3 gap-8">
          {pressLogos.map((press) => (
            <a
              key={press.name}
              href={press.url}
              className="flex items-center justify-center grayscale transition hover:grayscale-0"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src={press.logo} alt={press.name} className="h-12" />
            </a>
          ))}
        </div>
      </section>

      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-semibold text-charcoal">Our Manifesto</h2>
        <div className="rounded-4xl bg-white p-6 shadow-lifted">
          <ul className="mt-4 list-disc space-y-2 pl-6 text-sm text-slate-600">
            <li>Food should travel as beautifully as it plates. Packaging is thermal, breathable, and compostable.</li>
            <li>Menus should flex with weather, harvests, and inspiration. Expect weekly experiments and collaborations.</li>
            <li>Service should feel human. Our riders send updates, and our support crew actually picks up.</li>
          </ul>
        </div>
      </section>

      <section className="rounded-4xl bg-brand/10 p-6">
        <h2 className="text-2xl font-semibold text-brand">Where to find us</h2>
        <ul className="mt-4 space-y-3 text-sm text-brand/80">
          {site?.locations?.length ? (
            site.locations.map((location) => (
              <li key={location.name}>
                <span className="font-semibold text-brand-dark">{location.name}:</span> {location.address}
              </li>
            ))
          ) : (
            <>
              <li><span className="font-semibold text-brand-dark">Westlands Branch:</span> 123 Waiyaki Way, Nairobi</li>
              <li><span className="font-semibold text-brand-dark">Kilimani Kitchen:</span> 45 Argwings Kodhek Rd, Nairobi</li>
              <li><span className="font-semibold text-brand-dark">Karen Outlet:</span> Karen Hub Mall, Ground Floor</li>
            </>
          )}
        </ul>
      </section>
    </motion.div>
  )
}
