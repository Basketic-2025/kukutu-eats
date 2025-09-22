interface QuantityInputProps {
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
}

export const QuantityInput = ({ value, min = 1, max = 10, onChange }: QuantityInputProps) => {
  return (
    <div className="inline-flex items-center rounded-full border border-slate-200 bg-white shadow-sm">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="h-9 w-9 rounded-l-full text-lg text-charcoal transition hover:bg-slate-100"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="w-10 text-center text-sm font-semibold text-charcoal">{value}</span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="h-9 w-9 rounded-r-full text-lg text-charcoal transition hover:bg-slate-100"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  )
}
