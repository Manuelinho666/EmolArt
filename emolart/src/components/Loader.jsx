export default function Loader() {
  return <div className="loader"><div className="brush" /></div>
}
export const SkeletonGrid = ({ n = 8 }) => (
  <div className="grid-products">
    {Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '3/4' }} />)}
  </div>
)
