import { Truck, ShieldCheck } from 'lucide-react'

export default function DeliveryInfoPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand/10 via-sky-50 to-emerald-50 p-6 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl">Delivery Information</h1>
          <p className="mt-3 max-w-2xl text-slate-600">Fresh, fast, and careful: temperature‑controlled packaging and live rider updates across Nairobi.</p>
          <div className="mt-6 inline-flex items-center gap-3 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-brand shadow-sm ring-1 ring-brand/20">
            <Truck className="h-4 w-4" /> Nairobi-wide coverage
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-sky-200/40 blur-2xl" />
      </div>

      <section className="rounded-4xl bg-white p-6 shadow-lifted">
        <h2 className="text-2xl font-semibold text-charcoal">Delivery zones & timing</h2>
        <p className="mt-2 text-sm text-slate-500">
          We currently serve most Nairobi neighbourhoods from Kilimani to Westlands, Kileleshwa, Lavington, Parklands, Upper Hill, and CBD.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-parchment/60 p-4">
            <h3 className="text-lg font-semibold text-charcoal">Standard zone</h3>
            <p className="mt-2 text-sm text-slate-600">• Kilimani, Kileleshwa, Yaya, Lavington, Upper Hill<br />• Rider ETA 30 – 40 minutes<br />• Delivery fee KES 180</p>
          </div>
          <div className="rounded-3xl bg-parchment/60 p-4">
            <h3 className="text-lg font-semibold text-charcoal">Extended zone</h3>
            <p className="mt-2 text-sm text-slate-600">• Westlands, Parklands, Ngara, CBD, Riverside<br />• Rider ETA 40 – 55 minutes<br />• Delivery fee KES 220</p>
          </div>
        </div>
      </section>

      <section className="rounded-4xl bg-brand/10 p-6 ring-1 ring-brand/20">
        <h2 className="text-2xl font-semibold text-brand">Packaging promise</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-brand-dark">
          <li>Broths travel in double-sealed thermal flasks—no spills, no dilution.</li>
          <li>Crunchy toppings stay separate until you pour at your table.</li>
          <li>Compostable bowls that can go straight into your microwave.</li>
          <li>Riders carry insulated pods and moisture control packs for desserts.</li>
        </ul>
        <div className="mt-4 inline-flex items-center gap-2 text-brand">
          <ShieldCheck className="h-4 w-4" />
          <span className="text-sm font-semibold">All deliveries follow our hygiene protocols</span>
        </div>
      </section>

      <section className="rounded-4xl bg-white p-6 shadow-lifted">
        <h2 className="text-2xl font-semibold text-charcoal">Scheduling tips</h2>
        <ul className="mt-4 space-y-3 text-sm text-slate-600">
          <li>Pre-order up to five days ahead—perfect for crew dinners or shoot days.</li>
          <li>We ping you via WhatsApp when the rider is 5 minutes away.</li>
          <li>Need last minute tweaks? Reply to the SMS or call us at +254 711 555 555.</li>
          <li>Cashless only for now; KukukuPay simulates card payments for the demo.</li>
        </ul>
      </section>
    </div>
  )
}
