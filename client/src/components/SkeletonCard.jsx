export function FeaturedSkeleton() {
  return (
    <div className="featured-card skeleton-card-wrap">
      <div className="skeleton skeleton-featured-img" />
      <div className="featured-content">
        <div className="skeleton skeleton-pill" />
        <div className="skeleton skeleton-title-lg" />
        <div className="skeleton skeleton-title-lg short" />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text medium" />
        <div className="skeleton-footer-row">
          <div className="skeleton skeleton-circle" />
          <div className="skeleton skeleton-line-sm" />
        </div>
      </div>
    </div>
  );
}

export default function SkeletonCard() {
  return (
    <div className="story-card skeleton-card-wrap">
      <div className="skeleton skeleton-img" />
      <div className="story-card-body">
        <div className="skeleton skeleton-line-sm" />
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-title short" />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text medium" />
        <div className="skeleton-footer-row">
          <div className="skeleton skeleton-circle sm" />
          <div className="skeleton skeleton-line-sm" />
        </div>
      </div>
    </div>
  );
}
