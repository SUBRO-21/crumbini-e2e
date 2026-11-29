export default function Loading() {
  return (
    <div className="container page-narrow product-loading" role="status">
      <span className="sr-only">Loading</span>
      <div className="pdp-grid" aria-hidden="true">
        <div className="skeleton-card" />
        <div className="skeleton-list">
          {Array.from({ length: 4 }, (_, i) => <div className="skeleton-row" key={i} />)}
        </div>
      </div>
    </div>
  )
}
