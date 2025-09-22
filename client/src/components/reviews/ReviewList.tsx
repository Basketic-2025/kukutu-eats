import { ReviewCard } from './ReviewCard'
import { useReviews } from '../../hooks/useReviewsData'
import { EmptyState } from '../ui/EmptyState'
import { Loader } from '../ui/Loader'

interface ReviewListProps {
  menuItemId?: string
}

export const ReviewList = ({ menuItemId }: ReviewListProps) => {
  const { data, isLoading, isError } = useReviews({ menuItemId })

  if (isLoading) return <Loader />

  if (isError) {
    return (
      <EmptyState
        title="Couldn't load reviews"
        description="There was an error loading the reviews. Please try again."
      />
    )
  }

  if (!data?.reviews.length) {
    return (
      <EmptyState
        title="No reviews yet"
        description="Be the first to share your experience!"
      />
    )
  }

  const averageRating = 
    data.reviews.reduce((acc, review) => acc + review.rating, 0) / data.reviews.length

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div>
          <div className="text-2xl font-semibold text-charcoal">{averageRating.toFixed(1)}</div>
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <svg
                key={i}
                className={`h-5 w-5 ${i < Math.round(averageRating) ? 'text-yellow-400' : 'text-slate-300'}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <div className="text-sm text-slate-500">Based on {data.reviews.length} reviews</div>
        </div>
      </div>

      <div className="space-y-4">
        {data.reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </div>
  )
}