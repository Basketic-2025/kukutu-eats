import type { MenuItem } from '@kukuku/types'
import type { SyntheticEvent } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

import { useCartStore } from '../../stores/cartStore'

interface MenuCardProps {
  item: MenuItem
}

const FALLBACK_IMAGE_URL =
  'https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&w=1200&q=80'

const buildImageUrl = (url: string) => {
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}auto=format&fit=crop&w=640&q=70`
}

const formatCategory = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

export const MenuCard = ({ item }: MenuCardProps) => {
  const addItem = useCartStore((state) => state.addItem)

  const handleAdd = () => {
    addItem({
      id: `${item.id}-${Date.now()}`,
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      qty: 1,
      imageUrl: item.imageUrl
    })
    toast.success(`${item.name} added to cart`)
  }

  const handleImageError = (event: SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget
    if (image.dataset.fallbackApplied === 'true') {
      return
    }
    image.dataset.fallbackApplied = 'true'
    image.src = buildImageUrl(FALLBACK_IMAGE_URL)
  }

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 180, damping: 20 }}
      className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-lifted"
    >
      <Link to={`/menu/${item.slug}`} className="relative block overflow-hidden">
        <img
          src={buildImageUrl(item.imageUrl)}
          alt={item.name}
          className="h-44 w-full object-cover transition duration-500 hover:scale-[1.03]"
          loading="lazy"
          onError={handleImageError}
        />
        {!item.isAvailable && (
          <span className="absolute inset-x-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
            Sold out tonight
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link to={`/menu/${item.slug}`} className="text-lg font-semibold text-charcoal hover:text-brand">
              {item.name}
            </Link>
            <div className="text-right">
              <span className="text-sm font-semibold text-charcoal">
                KES {item.price.toLocaleString()}
              </span>
            </div>
          </div>
          <p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.description}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold uppercase tracking-wide text-slate-600">
            {formatCategory(item.category)}
          </span>
          {item.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full bg-brand/10 px-3 py-1 font-semibold uppercase tracking-wide text-brand">
              {tag}
            </span>
          ))}
        </div>
        <button
          onClick={handleAdd}
          disabled={!item.isAvailable}
          className="mt-auto inline-flex items-center justify-center rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {item.isAvailable ? 'Quick add' : 'Back soon'}
        </button>
      </div>
    </motion.article>
  )
}
