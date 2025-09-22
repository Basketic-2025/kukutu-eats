import type { Review, ReviewWithUser } from '@kukuku/types'
import { apiClient } from './client'

interface ReviewsQuery {
  menuItemId?: string
  rating?: number
  hasPhotos?: boolean
  page?: number
  limit?: number
}

export const fetchReviews = async (query?: ReviewsQuery) => {
  const response = await apiClient.get<{ reviews: ReviewWithUser[]; total: number }>('/reviews', {
    params: query
  })
  return response.data
}

export const createReview = async (data: {
  orderId: string
  rating: number
  text: string
  photos?: File[]
}) => {
  const formData = new FormData()
  formData.append('orderId', data.orderId)
  formData.append('rating', data.rating.toString())
  formData.append('text', data.text)
  
  if (data.photos) {
    data.photos.forEach((photo) => {
      formData.append('photos', photo)
    })
  }

  const response = await apiClient.post<{ review: Review }>('/reviews', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response.data.review
}

export const createReviewReply = async (reviewId: string, text: string) => {
  const response = await apiClient.post<{ review: Review }>(`/reviews/${reviewId}/reply`, { text })
  return response.data.review
}