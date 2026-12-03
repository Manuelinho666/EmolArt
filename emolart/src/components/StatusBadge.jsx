import { ORDER_STATUS, STATUS_FLOW } from '../lib/constants'
export default function StatusBadge({ status }) {
  const s = ORDER_STATUS[status] || ORDER_STATUS.pendiente
  return <span className="status" style={{ background: s.color }}>{s.emoji} {s.label}</span>
}
export function Timeline({ status }) {
  if (status === 'cancelado') return null
  const idx = STATUS_FLOW.indexOf(status)
  return (
    <div className="timeline">
      {STATUS_FLOW.map((s, i) => (
        <div key={s} className={`st ${i <= idx ? 'done' : ''}`}><i />{ORDER_STATUS[s].label}</div>
      ))}
    </div>
  )
}
