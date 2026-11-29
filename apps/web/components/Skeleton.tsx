export function Skeleton({ rows, label }: { rows: number; label: string }) {
  return (
    <div className="skeleton-list" role="status">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => <div className="skeleton-row" key={i} aria-hidden="true" />)}
    </div>
  )
}
