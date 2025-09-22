import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ReviewWithUser } from '@kukuku/types'

import { fetchReviews, createReview, createReviewReply } from '../api/reviews'

interface UseReviewsOptions {
  menuItemId?: string
  rating?: number
  hasPhotos?: boolean
  page?: number
  limit?: number
}

export const useReviews = (options?: UseReviewsOptions) => {
  return useQuery({
    queryKey: ['reviews', options],
    queryFn: () => fetchReviews(options)
  })
}

export const useCreateReview = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createReview,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
    }
  })
}

export const useCreateReviewReply = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ reviewId, text }: { reviewId: string; text: string }) =>
      createReviewReply(reviewId, text),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
    }
  })
}