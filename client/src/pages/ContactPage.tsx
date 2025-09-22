import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Mail, Phone, MapPin, MessageSquare } from 'lucide-react'

import { useSiteContent } from '../hooks/useSiteContent'

interface ContactValues {
  name: string
  email: string
  subject: string
  message: string
}

export default function ContactPage() {
  const { data: site, isLoading, error } = useSiteContent()
  const form = useForm<ContactValues>({ defaultValues: { name: '', email: '', subject: '', message: '' } })

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="text-lg text-slate-600">Loading...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold text-charcoal">Unable to load contact information</h1>
        <p className="mt-2 text-slate-600">Please try again later.</p>
      </div>
    )
  }

  const onSubmit = (values: ContactValues) => {
    console.log('contact', values)
    toast.success('Message sent! Our team will reply shortly.')
    form.reset()
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand/10 via-rose-50 to-amber-50 p-6 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl">Say hello</h1>
          <p className="mt-3 max-w-2xl text-slate-600">Planning a corporate lunch, private chef table, or just want to share your noodle love? Drop us a message.</p>
          <div className="mt-6 inline-flex items-center gap-3 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-brand shadow-sm ring-1 ring-brand/20">
            <MessageSquare className="h-4 w-4" /> We reply within 1 business day
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-rose-200/40 blur-2xl" />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr,320px]">
        <section className="rounded-4xl bg-white p-6 shadow-lifted">
          <h2 className="text-xl font-semibold text-charcoal">Send a message</h2>
          <form className="mt-6 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-600">
              Name
              <input className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" {...form.register('name', { required: true })} />
            </label>
            <label className="text-sm font-medium text-slate-600">
              Email
              <input type="email" className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" {...form.register('email', { required: true })} />
            </label>
          </div>
          <label className="text-sm font-medium text-slate-600">
            Subject
            <input className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" {...form.register('subject', { required: true })} />
          </label>
          <label className="text-sm font-medium text-slate-600">
            Message
            <textarea className="mt-1 h-32 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" {...form.register('message', { required: true })} />
          </label>
          <button type="submit" className="w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark">Send message</button>
          </form>
        </section>
        <aside className="rounded-4xl bg-charcoal p-6 text-parchment">
          <h2 className="text-xl font-semibold">Contact</h2>
          <div className="mt-4 space-y-3 text-sm text-parchment/80">
            <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {site?.contactEmail ?? 'hello@kukukueats.com'}</p>
            <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {site?.contactPhone ?? '+254 711 555 555'}</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Wood Avenue, Kilimani · Nairobi</p>
          </div>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-parchment/60">Kitchen labs</h3>
          <ul className="mt-3 space-y-2 text-sm text-parchment/80">
            {site?.locations?.map((location) => (
              <li key={location.name}>
                <span className="font-semibold text-white">{location.name}</span><br />
                {location.address}
              </li>
            )) ?? <li>Wood Avenue, Kilimani · Nairobi</li>}
          </ul>
        </aside>
      </div>
    </div>
  )
}
