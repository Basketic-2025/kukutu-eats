import { useState } from 'react'
import type { MenuCategory } from '@kukuku/types'
import { motion } from 'framer-motion'

import { MenuFilters } from '../components/menu/MenuFilters'
import { MenuCard } from '../components/menu/MenuCard'
import { EmptyState } from '../components/ui/EmptyState'
import { useMenu } from '../hooks/useMenuData'

export default function MenuPage() {
  const [category, setCategory] = useState<MenuCategory | undefined>()
  const [tag, setTag] = useState<string | undefined>()
  const [search, setSearch] = useState('')

  const { data, isLoading, isError } = useMenu({ category, tag, search })

  const items = data || [];
  // Make the page intentionally long by repeating items
  const repeatedItems = items.length > 0 ? Array.from({ length: 4 }).flatMap(() => items) : items

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand/10 via-amber-50 to-rose-50 p-6 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl">Explore the menu</h1>
          <p className="mt-3 max-w-2xl text-slate-600">Bowls, sides, drinks, and sweets—find your next favorite. Filter by mood, spice, or vibe.</p>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-rose-200/40 blur-2xl" />
      </div>

      <MenuFilters
        category={category}
        tag={tag}
        onCategoryChange={setCategory}
        onTagChange={setTag}
        onSearchChange={setSearch}
      />

      {isLoading && (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-80 animate-pulse rounded-3xl bg-slate-100" />
          ))}
        </div>
      )}

      {isError && (
        <EmptyState
          title="We ran into a kitchen delay."
          description="Something went wrong fetching the menu. Please refresh to try again."
          action={
            <button className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white" onClick={() => window.location.reload()}>
              Reload
            </button>
          }
        />
      )}

      {!isLoading && !isError && (!items || items.length === 0) && (
        <EmptyState
          title="Nothing matches those cravings just yet."
          description="Try tweaking your filters or search for something else."
        />
      )}

      {!isLoading && !isError && items && items.length > 0 && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.4 }}
          className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {repeatedItems.map((item, idx) => (
            <MenuCard key={`${item.id}-${idx}`} item={item} />
          ))}
        </motion.div>
      )}
      <div className="h-40" />
    </div>
  )
}


