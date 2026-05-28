type SkeletonLoaderProps = {
  width?: string | number
  height?: string | number
  borderRadius?: string
  className?: string
}

export function SkeletonLoader({ width = '100%', height = 16, borderRadius = '4px', className = '' }: SkeletonLoaderProps) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius }}
    />
  )
}

export function ListingCardSkeleton() {
  return (
    <div className="card listing-card-skeleton">
      <div className="listing-card-skeleton__header">
        <SkeletonLoader width={48} height={24} />
        <SkeletonLoader width={60} height={20} />
      </div>
      <div className="listing-card-skeleton__body">
        <SkeletonLoader width="70%" height={36} />
        <SkeletonLoader width="50%" height={20} />
      </div>
      <div className="listing-card-skeleton__footer">
        <SkeletonLoader width={80} height={28} borderRadius="8px" />
        <SkeletonLoader width={60} height={16} />
      </div>
    </div>
  )
}

export function SubCardSkeleton() {
  return (
    <div className="card sub-card-skeleton">
      <div className="listing-card-skeleton__header">
        <SkeletonLoader width={48} height={24} />
        <SkeletonLoader width={60} height={20} />
      </div>
      <div className="listing-card-skeleton__body">
        <SkeletonLoader width="70%" height={36} />
        <SkeletonLoader width="50%" height={20} />
      </div>
      <div className="listing-card-skeleton__footer">
        <SkeletonLoader width={90} height={28} borderRadius="8px" />
      </div>
    </div>
  )
}
