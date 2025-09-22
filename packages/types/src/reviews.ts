import { z } from 'zod'
import { userSchema } from './index'

export const reviewRatingSchema = z.number().min(1).max(5)
export type ReviewRating = z.infer<typeof reviewRatingSchema>

export const reviewSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  orderId: z.string().min(1),
  rating: reviewRatingSchema,
  text: z.string().min(10).max(1000),
  photos: z.array(z.string().url()),
  createdAt: z.string().datetime({ offset: true }),
  isVerifiedPurchase: z.boolean(),
  ownerReply: z.object({
    text: z.string().min(1).max(1000),
    createdAt: z.string().datetime({ offset: true })
  }).optional()
})

export type Review = z.infer<typeof reviewSchema>

export const reviewWithUserSchema = reviewSchema.extend({
  user: userSchema.pick({
    name: true
  })
})

export type ReviewWithUser = z.infer<typeof reviewWithUserSchema>