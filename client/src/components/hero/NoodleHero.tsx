import { motion } from 'framer-motion'
import { useMemo } from 'react'

const heroPhotos = [
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=70',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=70',
  'https://images.unsplash.com/photo-1543353071-10c8ba85a904?auto=format&fit=crop&w=1600&q=70'
]

export const NoodleHero = () => {
  const photo = useMemo(() => heroPhotos[Math.floor(Math.random() * heroPhotos.length)], [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative h-[420px] w-full overflow-hidden rounded-4xl shadow-lifted"
    >
      <img src={photo} alt="KUKUKU EATS dining room" className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-br from-charcoal/70 via-charcoal/40 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end gap-3 p-10 text-parchment">
        <h2 className="text-3xl font-semibold sm:text-4xl">Inside the KUKUKU kitchen lab</h2>
        <p className="max-w-xl text-sm text-parchment/80 sm:text-base">
          Slow-fermented broths, wok-fired aromatics, and plating theatrics. Take a peek at where your bowls are composed before the riders roll out.
        </p>
      </div>
    </motion.div>
  )
}
