import { ShieldCheck, ThermometerSun, AlertTriangle, ClipboardCheck, Store, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HygienePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand/10 via-amber-50 to-rose-50 p-6 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl">Food Safety & Allergen Information</h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            We go beyond compliance to protect every guest. From temperature logs to audited procedures,
            your meal is prepared with care, precision, and pride.
          </p>
          <div className="mt-6 inline-flex items-center gap-3 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-brand shadow-sm ring-1 ring-brand/20">
            <ShieldCheck className="h-4 w-4" /> Certified hygiene protocols in place
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-rose-200/40 blur-2xl" />
      </div>

      {/* Key pillars */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-lifted ring-1 ring-slate-100">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <ThermometerSun className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-charcoal">Temperature Control</h3>
          <p className="mt-2 text-sm text-slate-600">Cold chain integrity and calibrated probes ensure safe holding and cooking ranges.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Daily calibration checks</li>
            <li>Automated temperature logs</li>
            <li>Rapid-cooling procedures</li>
          </ul>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lifted ring-1 ring-slate-100">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-charcoal">Training & Audits</h3>
          <p className="mt-2 text-sm text-slate-600">Staff complete routine hygiene certifications and third‑party audits verify compliance.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Quarterly certification refreshers</li>
            <li>Documented SOPs and checklists</li>
            <li>Surprise spot‑checks</li>
          </ul>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lifted ring-1 ring-slate-100">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-charcoal">Allergen Control</h3>
          <p className="mt-2 text-sm text-slate-600">Clear labeling and dedicated prep reduce cross‑contact risk for sensitive guests.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Peanuts', 'Tree nuts', 'Eggs', 'Dairy', 'Soy', 'Gluten', 'Shellfish'].map((a) => (
              <span key={a} className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {a}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Sourcing & traceability */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-lifted ring-1 ring-slate-100">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
            <Store className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-charcoal">Trusted Suppliers</h3>
          <p className="mt-2 text-sm text-slate-600">We partner with vetted producers who meet strict safety and quality standards.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Documented provenance</li>
            <li>Storage and handling compliance</li>
            <li>Routine quality inspections</li>
          </ul>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lifted ring-1 ring-slate-100">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-green-100 text-green-600">
            <Sprout className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-charcoal">Sustainability & Freshness</h3>
          <p className="mt-2 text-sm text-slate-600">We prioritize seasonal sourcing and cold‑chain delivery to your door.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Seasonal menus</li>
            <li>Optimized delivery windows</li>
            <li>Recyclable packaging</li>
          </ul>
        </div>
      </div>

      {/* Help & contact */}
      <div className="mt-10 rounded-4xl bg-brand/10 p-6 ring-1 ring-brand/20">
        <h3 className="mb-2 font-semibold text-brand">Have questions about allergens?</h3>
        <p className="text-slate-600">
          Tell us about your dietary needs. We’ll recommend safe options and note your order for our kitchen.
        </p>
        <Link
          to="/contact"
          className="mt-4 inline-block rounded-full bg-brand px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand/90"
        >
          Contact support
        </Link>
      </div>
    </div>
  )
}