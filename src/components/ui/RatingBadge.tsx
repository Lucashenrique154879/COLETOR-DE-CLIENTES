import React from 'react';
import { Star } from 'lucide-react';

interface RatingBadgeProps {
  rating: number;
  reviewCount?: number;
  /** Container classes, so each screen keeps its own sizing/spacing */
  className?: string;
  starClassName?: string;
  /** Renders "(12 avaliações)" instead of "(12)" */
  withReviewLabel?: boolean;
  /** Renders the review count outside of the badge */
  reviewCountSlot?: 'inside' | 'none';
}

export const RatingBadge: React.FC<RatingBadgeProps> = ({
  rating,
  reviewCount,
  className = '',
  starClassName = 'w-3 h-3 fill-amber-400 text-amber-400',
  withReviewLabel = false,
  reviewCountSlot = 'inside'
}) => (
  <span className={className}>
    <Star className={starClassName} />
    {rating.toFixed(1)}
    {reviewCountSlot === 'inside' && reviewCount !== undefined && (
      <> ({reviewCount}{withReviewLabel ? ' avaliações' : ''})</>
    )}
  </span>
);
