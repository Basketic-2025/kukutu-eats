import { useQuery } from '@tanstack/react-query'

interface SocialPost {
  id: string
  type: 'instagram' | 'tiktok'
  imageUrl: string
  caption: string
  likes: number
  url: string
  createdAt: string
}

// This would be replaced with actual API calls to Instagram/TikTok
const mockSocialFeed: SocialPost[] = [
  {
    id: '1',
    type: 'instagram',
    imageUrl: '/social/insta1.jpg',
    caption: 'Our signature ramen bowl 🍜 #KukukuEats #NairobiFood',
    likes: 245,
    url: 'https://instagram.com/p/123',
    createdAt: new Date().toISOString()
  },
  // Add more mock posts
]

export const useSocialFeed = (count = 6) => {
  return useQuery({
    queryKey: ['social-feed', count],
    queryFn: () => Promise.resolve(mockSocialFeed.slice(0, count)),
    staleTime: 1000 * 60 * 5 // 5 minutes
  })
}