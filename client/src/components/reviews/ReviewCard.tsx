import type { ReviewWithUser } from '@kukuku/types'
import { formatDistanceToNow } from 'date-fns'

interface ReviewCardProps {
  review: ReviewWithUser
}

export const ReviewCard = ({ review }: ReviewCardProps) => {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-charcoal">{review.user.name}</span>
            {review.isVerifiedPurchase && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                Verified buyer
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <svg
                  key={i}
                  className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400' : 'text-slate-300'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span>•</span>
            <time dateTime={review.createdAt} className="text-slate-500">
              {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
            </time>
          </div>
        </div>
      </div>

      <p className="whitespace-pre-line text-slate-600">{review.text}</p>

      {review.photos.length > 0 && (
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {review.photos.map((photo, index) => (
            <img
              key={index}
              src={photo}
              alt={`Review photo ${index + 1}`}
              className="h-24 w-24 rounded-lg object-cover"
            />
          ))}
        </div>
      )}

      {review.ownerReply && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4">
          <div className="mb-2">
            <div className="font-semibold text-charcoal">Owner's Reply</div>
            <time dateTime={review.ownerReply.createdAt} className="text-sm text-slate-500">
              {formatDistanceToNow(new Date(review.ownerReply.createdAt), { addSuffix: true })}
            </time>
          </div>
          <p className="whitespace-pre-line text-slate-600">{review.ownerReply.text}</p>
        </div>
      )}
    </div>
  )
}