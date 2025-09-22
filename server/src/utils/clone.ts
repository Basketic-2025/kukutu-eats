export const clone = <T>(value: T): T => {
  const copier = (globalThis as unknown as { structuredClone?: (input: T) => T }).structuredClone
  if (typeof copier === 'function') {
    return copier(value)
  }
  return JSON.parse(JSON.stringify(value))
}
