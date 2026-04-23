import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'

export default function SeverityBadge({ severity = 'general' }) {
  const styles = {
    critical: 'bg-critical-bg text-critical border-[rgba(220,38,38,0.2)]',
    high: 'bg-high-bg text-high border-[rgba(217,119,6,0.2)]',
    low: 'bg-safe-bg text-safe border-[rgba(5,150,105,0.2)]',
    general: 'bg-slate-50 text-slate-600 border-slate-200',
  }
  const Icon = severity === 'low' ? CheckCircle2 : severity === 'general' ? Info : AlertTriangle
  return (
    <span className={`inline-flex h-6 items-center gap-1 rounded-sm border px-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${styles[severity] || styles.general}`}>
      <Icon size={12} aria-hidden="true" />
      {severity}
    </span>
  )
}
