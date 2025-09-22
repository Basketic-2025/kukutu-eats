import type { MenuCategory } from '@kukuku/types'
import clsx from 'clsx'
import { useState } from 'react'

import { dietaryTags, menuCategories } from '../../hooks/useMenuData'
import { TagPill } from '../ui/TagPill'

interface MenuFiltersProps {
  category?: MenuCategory
  tag?: string
  onCategoryChange: (category?: MenuCategory) => void
  onTagChange: (tag?: string) => void
  onSearchChange: (search: string) => void
}

export const MenuFilters = ({ category, tag, onCategoryChange, onTagChange, onSearchChange }: MenuFiltersProps) => {
  const [searchValue, setSearchValue] = useState('')

  return (
    <div className="flex flex-col gap-6 rounded-3xl bg-white p-6 shadow-lifted">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-charcoal">Browse the line-up</h2>
          <p className="text-sm text-slate-500">Sort by vibes, moods, or cravings.</p>
        </div>
        <input
          value={searchValue}
          onChange={(event) => {
            const value = event.target.value
            setSearchValue(value)
            onSearchChange(value)
          }}
          placeholder="Search noodles, toppings, drinks..."
          className="w-full rounded-full border border-slate-200 px-5 py-2 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 sm:w-64"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {menuCategories.map((entry) => (
          <button
            key={entry.value}
            onClick={() => onCategoryChange(category === entry.value ? undefined : entry.value)}
            className={clsx(
              'rounded-full px-4 py-2 text-sm font-semibold transition',
              category === entry.value
                ? 'bg-brand text-white shadow-lifted'
                : 'bg-slate-100 text-slate-600 hover:bg-brand/10 hover:text-brand'
            )}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {dietaryTags.map((entry) => (
          <TagPill
            key={entry.value}
            label={entry.label}
            active={tag === entry.value}
            onClick={() => onTagChange(tag === entry.value ? undefined : entry.value)}
          />
        ))}
      </div>
    </div>
  )
}



