import { useNavigate } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'

import { useCartCount, useCartSubtotal } from '../../stores/cartStore'

export const FloatingCartButton = () => {
  const navigate = useNavigate()
  const count = useCartCount()
  const subtotal = useCartSubtotal()

  if (count === 0) {
    return null
  }

  return (
    <button
      onClick={() => navigate('/cart')}
      className="fixed bottom-6 right-4 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white shadow-2xl shadow-brand/40 transition hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-brand/70 lg:hidden"
      aria-label="Open cart"
    >
      <ShoppingBag className="h-4 w-4" />
      {count} item{count > 1 ? 's' : ''} · KES {subtotal.toLocaleString()}
    </button>
  )
}
