interface EmptyStateProps {
  title: string
  description?: string
  action?: React.ReactNode
}

export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center gap-4 rounded-4xl border border-dashed border-slate-200 bg-white/60 p-12 text-center text-slate-600 dark:border-white/10 dark:bg-slate-900/60 dark:text-white">
    <p className="text-xl font-semibold text-charcoal dark:text-white">{title}</p>
    {description && <p className="max-w-sm text-sm text-slate-500 dark:text-slate-200">{description}</p>}
    {action}
  </div>
)
