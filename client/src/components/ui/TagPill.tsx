import clsx from 'clsx'

interface TagPillProps {
  label: string
  active?: boolean
  onClick?: () => void
}

export const TagPill = ({ label, active, onClick }: TagPillProps) => (
  <button
    onClick={onClick}
    className={clsx(
      'rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide transition',
      active ? 'bg-brand text-white shadow-lifted' : 'bg-slate-100 text-slate-500 hover:bg-brand/10 hover:text-brand'
    )}
  >
    {label}
  </button>
)
