import { useNavigate } from 'react-router-dom'

import { EmptyState } from '../components/ui/EmptyState'
import { QuantityInput } from '../components/menu/QuantityInput'
import { useCartStore } from '../stores/cartStore'

export default function CartPage() {
  const navigate = useNavigate()
  const { items, subtotal, updateQuantity, removeItem, clear } = useCartStore()
  const deliveryFeeEstimate = subtotal > 0 ? 180 + Math.min(260, Math.round(subtotal * 0.05)) : 0
  const total = subtotal + deliveryFeeEstimate

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Your cart is currently craving-free"
          description="Browse the menu to add bowls, sides, and drinks to your delivery."
          action={
            <button
              onClick={() => navigate('/menu')}
              className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white"
            >
              Explore menu
            </button>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-charcoal sm:text-4xl">Your feast line-up</h1>
          <p className="text-sm text-slate-500">Double-check quantities, add sauces, and we&apos;ll handle the rest.</p>
        </div>
        <button className="text-sm font-semibold text-brand hover:text-brand-dark" onClick={clear}>
          Clear cart
        </button>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr),360px]">
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-lifted sm:flex-row sm:items-center">
              <img
                src={`${item.imageUrl ?? 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=400&q=60'}`}
                alt={item.name}
                className="h-24 w-full rounded-2xl object-cover sm:h-24 sm:w-32"
              />
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-base font-semibold text-charcoal">{item.name}</p>
                    <p className="text-sm text-slate-500">KES {item.price.toLocaleString()}</p>
                  </div>
                  <button className="text-sm text-slate-500 hover:text-brand" onClick={() => removeItem(item.menuItemId)}>
                    Remove
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <QuantityInput value={item.qty} onChange={(value) => updateQuantity(item.menuItemId, value)} max={8} />
                  <p className="font-semibold text-charcoal">KES {(item.price * item.qty).toLocaleString()}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="rounded-3xl bg-white p-6 shadow-lifted">
          <h2 className="text-xl font-semibold text-charcoal">Order summary</h2>
          <dl className="mt-6 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <dt>Subtotal</dt>
              <dd>KES {subtotal.toLocaleString()}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt>Estimated delivery fee</dt>
              <dd>KES {deliveryFeeEstimate.toLocaleString()}</dd>
            </div>
            <div className="flex items-center justify-between text-base font-semibold text-charcoal">
              <dt>Total due</dt>
              <dd>KES {total.toLocaleString()}</dd>
            </div>
          </dl>
          <button
            onClick={() => navigate('/checkout')}
            className="mt-6 w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
          >
            Proceed to checkout
          </button>
          <p className="mt-3 text-xs text-slate-400">
            Delivery fee is finalised based on your exact location and timing. We&apos;ll confirm on the next step.
          </p>
        </aside>
      </div>
    </div>
  )
}
