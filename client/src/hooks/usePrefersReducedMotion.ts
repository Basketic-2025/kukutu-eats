import { useEffect, useState } from 'react'

export const usePrefersReducedMotion = () => {
  const [prefers, setPrefers] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefers(mediaQuery.matches)
    const handler = (event: MediaQueryListEvent) => setPrefers(event.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  return prefers
}
