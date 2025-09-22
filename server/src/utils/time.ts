const unitMap: Record<string, number> = {
  ms: 1,
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000
}

export const durationToMs = (input: string): number => {
  const trimmed = input.trim()
  const match = trimmed.match(/^(\d+)(ms|s|m|h|d)$/)
  if (!match) {
    throw new Error(`Unsupported duration format: ${input}`)
  }
  const [, amount, unit] = match
  return Number(amount) * unitMap[unit]
}

export const addDuration = (date: Date, duration: string): Date => {
  const ms = durationToMs(duration)
  return new Date(date.getTime() + ms)
}
