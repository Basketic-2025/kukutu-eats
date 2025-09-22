import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'

import { QuantityInput } from '../components/menu/QuantityInput'
import { MenuCard } from '../components/menu/MenuCard'
import { EmptyState } from '../components/ui/EmptyState'
import { useMenu, useMenuItem } from '../hooks/useMenuData'
import { useCartStore } from '../stores/cartStore'

export default function MenuItemPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: item, isLoading: itemLoading, isError: itemError } = useMenuItem(slug)
  const { data: menu, isLoading: menuLoading, isError: menuError } = useMenu()
  const [quantity, setQuantity] = useState(1)
  const addItem = useCartStore((state) => state.addItem)

  const isLoading = itemLoading || menuLoading
  const isError = itemError || menuError

  const related = useMemo(() => {
    if (!menu || !item) return []
    return menu
      .filter((entry) => entry.category === item.category && entry.id !== item.id)
      .slice(0, 3)
  }, [menu, item])

  const handleAdd = () => {
    if (!item) return
    addItem({
      id: `${item.id}-${Date.now()}`,
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      qty: quantity,
      imageUrl: item.imageUrl
    })
    toast.success(`${item.name} x${quantity} added to cart`)
  }

  if (isLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">Loading…</div>
  }

  if (isError || !item) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState title="We couldn&apos;t find that dish." description="It may be sold out or renamed. Explore the menu for more goodies." />
      </div>
    )
  }

  return (
    <div className="space-y-16">
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
          <div className="relative overflow-hidden rounded-4xl shadow-lifted">
            <img
              src={`${item.imageUrl}?auto=format&fit=crop&w=1200&q=70`}
              alt={item.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-parchment">
              <p className="text-sm uppercase tracking-wider text-parchment/70">{item.category}</p>
              <h1 className="text-3xl font-semibold">{item.name}</h1>
            </div>
          </div>
          <div className="flex flex-col gap-6 rounded-4xl bg-white p-8 shadow-lifted">
            <div>
              <p className="text-sm uppercase tracking-wider text-brand">Chef&apos;s tasting notes</p>
              <p className="mt-3 text-base text-slate-600">{item.description}</p>
            </div>
            <div className="flex items-center gap-4">
              {item.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-semibold text-charcoal">KES {item.price.toLocaleString()}</span>
              <QuantityInput value={quantity} onChange={setQuantity} max={6} />
            </div>
            <button
              onClick={handleAdd}
              disabled={!item.isAvailable}
              className="rounded-full bg-charcoal px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {item.isAvailable ? 'Add to cart' : 'Temporarily sold out'}
            </button>
            <p className="text-xs text-slate-400">
              Delivery packaging keeps noodles springy and broths piping hot. Reheat instructions arrive in your inbox.
            </p>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-charcoal">You might also love</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {related.map((entry) => (
              <MenuCard key={entry.id} item={entry} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
