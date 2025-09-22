import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Navigate } from 'react-router-dom'

import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../features/auth/AuthProvider'
import { useCreateOrder } from '../hooks/useOrdersData'
import { usePaymentFlow } from '../hooks/usePaymentFlow'
import { useCartStore } from '../stores/cartStore'

interface CheckoutFormValues {
  line1: string
  line2?: string
  city: string
  postalCode: string
  deliveryOption: 'ASAP' | 'SCHEDULED'
  scheduledSlot?: string
  notes?: string
  cardNumber: string
  cardExpMonth: string
  cardExpYear: string
  cardCvc: string
}

const scheduleOptions = [
  'Today 18:00 - 19:00',
  'Tonight 20:00 - 21:00',
  'Tomorrow 12:00 - 13:00',
  'Weekend Brunch 11:00 - 12:00'
]

export default function CheckoutPage() {
  const { user } = useAuth()
  const { items, subtotal, clear } = useCartStore()
  const createOrderMutation = useCreateOrder()
  const paymentFlow = usePaymentFlow()
  const [orderContext, setOrderContext] = useState<{ id: string; clientSecret: string } | null>(null)

  const form = useForm<CheckoutFormValues>({
    defaultValues: {
      line1: '',
      line2: '',
      city: 'Nairobi',
      postalCode: '',
      deliveryOption: 'ASAP',
      notes: '',
      cardNumber: '4242424242424242',
      cardExpMonth: '12',
      cardExpYear: String(new Date().getFullYear() + 1),
      cardCvc: '123'
    }
  })

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Sign in to checkout"
          description="Log in to sync your address book, unlock loyalty rewards, and place your order."
          action={
            <a href="#" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white" onClick={() => toast.error('Use the sign in button above to continue.')}>Sign in</a>
          }
        />
      </div>
    )
  }

  if (items.length === 0) {
    return <Navigate to="/menu" replace />
  }

  const onSubmit = async (values: CheckoutFormValues) => {
    if (createOrderMutation.isPending || paymentFlow.isLoading) return

    try {
      const payload = {
        items: items.map((item) => ({ menuItemId: item.menuItemId, qty: item.qty })),
        address: {
          line1: values.line1,
          line2: values.line2,
          city: values.city,
          postalCode: values.postalCode
        },
        paymentMethod: 'kukukupay' as const,
        deliveryOption: values.deliveryOption,
        scheduledSlot: values.deliveryOption === 'SCHEDULED' ? values.scheduledSlot : undefined,
        notes: values.notes
      }

      const result = await createOrderMutation.mutateAsync(payload)
      setOrderContext({ id: result.order.id, clientSecret: result.payment.clientSecret })

      paymentFlow.confirm({
        clientSecret: result.payment.clientSecret,
        card: {
          number: values.cardNumber.replace(/\s+/g, ''),
          expMonth: Number(values.cardExpMonth),
          expYear: Number(values.cardExpYear),
          cvc: values.cardCvc
        }
      })

      clear()
      toast.success('Order placed! Finishing up payment…')
    } catch (error) {
      console.error(error)
      toast.error('We could not place your order. Please review your details.')
    }
  }

  const total = subtotal + 180

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr),380px]">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <section className="rounded-4xl bg-white p-6 shadow-lifted dark:bg-slate-900">
            <h2 className="text-xl font-semibold text-charcoal dark:text-white">Delivery details</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-600 dark:text-white">
                Address line 1
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
                  {...form.register('line1', { required: 'Street address is required' })}
                />
              </label>
              <label className="text-sm font-medium text-slate-600 dark:text-white">
                Address line 2 (optional)
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
                  {...form.register('line2')}
                />
              </label>
              <label className="text-sm font-medium text-slate-600 dark:text-white">
                City
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
                  {...form.register('city', { required: true })}
                />
              </label>
              <label className="text-sm font-medium text-slate-600 dark:text-white">
                Postal code
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
                  {...form.register('postalCode', { required: true })}
                />
              </label>
            </div>
            <label className="mt-4 block text-sm font-medium text-slate-600 dark:text-white">
              Notes for the chef or rider (optional)
              <textarea
                {...form.register('notes')}
                className="mt-1 h-24 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
              />
            </label>
          </section>

          <section className="rounded-4xl bg-white p-6 shadow-lifted dark:bg-slate-900">
            <h2 className="text-xlfont-semibold text-charcoal dark:text-white">Delivery timing</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {['ASAP', 'SCHEDULED'].map((option) => (
                <label key={option} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-charcoal transition hover:border-brand dark:border-white/10 dark:bg-slate-800 dark:text-white">
                  <input
                    type="radio"
                    value={option}
                    {...form.register('deliveryOption')}
                    className="h-4 w-4 border-slate-300 text-brand focus:ring-brand dark:border-white/20"
                  />
                  {option === 'ASAP' ? 'ASAP (average 35 minutes)' : 'Scheduled drop-off'}
                </label>
              ))}
            </div>
            {form.watch('deliveryOption') === 'SCHEDULED' && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {scheduleOptions.map((slot) => (
                  <label key={slot} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-charcoal transition hover:border-brand dark:border-white/10 dark:bg-slate-800 dark:text-white">
                    <input
                      type="radio"
                      value={slot}
                      {...form.register('scheduledSlot', { required: true })}
                      className="h-4 w-4 border-slate-300 text-brand focus:ring-brand dark:border-white/20"
                    />
                    {slot}
                  </label>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-4xl bg-white p-6 shadow-lifted dark:bg-slate-900">
            <h2 className="text-xl font-semibold text-charcoal dark:text-white">Payment</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-200">Use the KukukuPay demo numbers: 4242 4242 4242 4242 for success, 4000 0000 0000 0002 to simulate failure.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-600 dark:text-white">
                Card number
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
                  {...form.register('cardNumber', { required: true })}
                />
              </label>
              <label className="text-sm font-medium text-slate-600 dark:text-white">
                Expiry month
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
                  {...form.register('cardExpMonth', { required: true })}
                />
              </label>
              <label className="text-sm font-medium text-slate-600 dark:text-white">
                Expiry year
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
                  {...form.register('cardExpYear', { required: true })}
                />
              </label>
              <label className="text-sm font-medium text-slate-600 dark:text-white">
                CVC
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-white/10 dark:bg-slate-800 dark:text-white"
                  {...form.register('cardCvc', { required: true })}
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={createOrderMutation.isPending || paymentFlow.isLoading}
              className="mt-6 w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {paymentFlow.isLoading || createOrderMutation.isPending ? 'Processing…' : 'Place order & pay'}
            </button>
            {paymentFlow.requiresAction && orderContext && (
              <div className="mt-6 rounded-3xl border border-brand/40 bg-brand/5 p-5 text-sm text-charcoal dark:text-white">
                <p className="font-semibold">3-D Secure simulation</p>
                <p className="mt-1 text-slate-600 dark:text-slate-200">
                  Tap authenticate to approve the payment. Demo only—no real charges.
                </p>
                <button
                  className="mt-3 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white dark:bg-white dark:text-charcoal"
                  onClick={() =>
                    paymentFlow.authenticate({
                      clientSecret: orderContext.clientSecret,
                      card: {
                        number: form.getValues('cardNumber').replace(/\s+/g, ''),
                        expMonth: Number(form.getValues('cardExpMonth')),
                        expYear: Number(form.getValues('cardExpYear')),
                        cvc: form.getValues('cardCvc')
                      }
                    })
                  }
                >
                  Authenticate payment
                </button>
              </div>
            )}
          </section>
        </form>

        <aside className="space-y-4 rounded-4xl bg-white p-6 shadow-lifted dark:bg-slate-900">
          <h2 className="text-xl font-semibold text-charcoal dark:text-white">Order recap</h2>
          <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-200">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span>{item.qty}× {item.name}</span>
                <span>KES {(item.qty * item.price).toLocaleString()}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-200">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>KES {subtotal.toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery (estimate)</dt>
              <dd>KES 180</dd>
            </div>
            <div className="flex justify-between text-base font-semibold text-charcoal dark:text-white">
              <dt>Total</dt>
              <dd>KES {total.toLocaleString()}</dd>
            </div>
          </dl>
          <p className="text-xs text-slate-400 dark:text-slate-400">
            KukukuPay is a simulated provider for demo purposes only. No real card data is stored.
          </p>
        </aside>
      </div>
    </div>
  )
}
