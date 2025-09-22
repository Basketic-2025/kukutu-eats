import { useSocialFeed } from '../../hooks/useSocialFeed'
import { motion } from 'framer-motion'

interface SocialFeedProps {
  count?: number
  className?: string
}

export const SocialFeed = ({ count = 6, className = '' }: SocialFeedProps) => {
  const { data: posts = [], isLoading } = useSocialFeed(count)

  if (isLoading) {
    return (
      <div className={`grid gap-4 ${className}`} style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    )
  }

  return (
    <div className={`grid gap-4 ${className}`} style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
      {posts.map((post, index) => (
        <motion.a
          key={post.id}
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group aspect-square overflow-hidden rounded-lg bg-slate-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: index * 0.1 }}
        >
          <div className="relative h-full w-full">
            <img
              src={post.imageUrl}
              alt={post.caption}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
            <div className="absolute bottom-0 left-0 right-0 p-4 text-white opacity-0 transition duration-300 group-hover:opacity-100">
              <p className="line-clamp-2 text-sm">{post.caption}</p>
              <div className="mt-2 flex items-center gap-2 text-xs">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span>{post.likes}</span>
              </div>
            </div>
          </div>
        </motion.a>
      ))}
    </div>
  )
}