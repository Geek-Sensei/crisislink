export default function StatusPill({ status = 'open', dark = false }) {
  const cfg = {
    open: ['bg-slate-100 text-text-secondary', 'bg-text-tertiary', 'NOTIFIED'],
    accepted: ['bg-high-bg text-high', 'bg-high animate-pulse', 'ACCEPTED'],
    onScene: ['bg-blue-50 text-hotel', 'bg-hotel animate-pulse', 'EN ROUTE'],
    awaitingSafetyConfirmation: ['bg-high-bg text-high', 'bg-high animate-pulse', 'VERIFYING'],
    resolved: ['bg-safe-bg text-safe', 'bg-safe', 'RESOLVED'],
  }[status] || ['bg-slate-100 text-text-secondary', 'bg-text-tertiary', status]
  const darkClass = dark ? 'bg-white/10 text-white' : cfg[0]
  return (
    <span className={`inline-flex h-7 items-center gap-2 rounded-full px-3 text-xs font-semibold uppercase tracking-wide ${darkClass}`} style={{ animation: 'status-fade-in 300ms ease both' }}>
      <span className={`h-1.5 w-1.5 rounded-full ${dark ? 'bg-violet-300' : cfg[1]}`} />
      {cfg[2]}
    </span>
  )
}
