// Manchas de pintura y pinceladas decorativas
export const Splash = ({ color = 'var(--primary)', style, size = 220 }) => (
  <svg className="splash" style={style} width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
    <path fill={color} d="M45.7-62.3C57.5-52.4 64.4-37 69.6-20.8c5.2 16.3 8.7 33.4 2.5 46-6.2 12.6-22.1 20.7-37.5 27.6-15.4 6.9-30.4 12.6-44.6 9.8C-24.2 59.8-37.6 48.5-49.7 35.6-61.8 22.6-72.6 8-72.4-6.5c.3-14.6 11.6-29 24.4-39.5C-35.2-56.5-21-63-5.6-64.9 9.8-66.8 33.9-72.2 45.7-62.3Z" transform="translate(100 100)" />
    <circle cx="178" cy="40" r="9" fill={color} /><circle cx="25" cy="170" r="6" fill={color} /><circle cx="165" cy="168" r="4" fill={color} />
  </svg>
)
export const Underline = () => (
  <svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true">
    <path d="M5 20 C 60 5, 120 28, 175 14 S 260 6, 295 16" fill="none" strokeWidth="9" strokeLinecap="round" />
  </svg>
)
export function Floaties() {
  const items = [
    { w: 90, top: '12%', left: '4%', c: 'var(--secondary)', d: '0s' },
    { w: 50, top: '70%', left: '45%', c: 'var(--accent)', d: '-3s' },
    { w: 130, top: '-4%', left: '62%', c: 'var(--primary-soft)', d: '-6s' },
    { w: 40, top: '82%', left: '8%', c: 'var(--primary)', d: '-2s' },
  ]
  return items.map((i, k) => (
    <span key={k} className="floaty" style={{ width: i.w, height: i.w, top: i.top, left: i.left, background: i.c, animationDelay: i.d }} />
  ))
}
