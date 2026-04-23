import { useState } from 'react'
import { ChevronDown, FileText, MapPinned, Radio, UserRound } from 'lucide-react'
import SeverityBadge from './SeverityBadge'
import StatusPill from './StatusPill'

export default function AlertCard({ alert, onBroadcast, onReport }) {
  const [open, setOpen] = useState(false)
  const guest = alert.raisedBy || {}
  const border = alert.severity === 'high' ? 'border-l-high' : alert.severity === 'low' ? 'border-l-safe' : 'border-l-critical'
  const elapsed = new Date(alert.raisedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <article className={`animate-slide-in-top overflow-hidden rounded-lg border border-slate-200 border-l-4 ${border} bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-raised`}>
      <button className="w-full px-4 py-3 text-left" onClick={() => setOpen((v) => !v)}>
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
          <SeverityBadge severity={alert.severity} />
          <span className="font-mono text-[13px] font-semibold text-text-primary">Floor {alert.floor} &middot; Room {alert.room}</span>
          <span className="font-mono text-xs text-text-tertiary">{elapsed}</span>
        </div>
        <div className="mt-3 grid gap-1 md:grid-cols-[180px_1fr]">
          <strong className="flex items-center gap-2 text-[15px] text-text-primary"><UserRound size={15} />{guest.name || 'Guest'}</strong>
          <p className="line-clamp-2 text-sm leading-5 text-text-secondary">{alert.description || alert.summary || 'Emergency alert raised from guest room.'}</p>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <StatusPill status={alert.status} />
          <span className="text-sm font-medium text-text-secondary">{alert.responderId?.name || 'Awaiting responder'}</span>
          {(alert.eta || alert.status === 'accepted') && <span className="ml-auto rounded-sm bg-blue-50 px-2 py-1 font-mono text-sm font-bold text-hotel">{alert.eta || '9 min'}</span>}
          <ChevronDown className={`text-text-tertiary transition ${open ? 'rotate-180' : ''}`} size={18} />
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-100 bg-slate-50/70 p-4">
          <div className="grid gap-4 md:grid-cols-[140px_1fr_1.15fr]">
            <div className="relative h-24 overflow-hidden rounded-md border border-slate-200 bg-white">
              <div className="absolute inset-3 rounded-sm border border-slate-300" />
              <div className="absolute left-8 top-7 h-8 w-14 rounded-sm bg-critical/20 ring-2 ring-critical/40" />
              <p className="absolute bottom-2 left-3 text-[11px] font-semibold uppercase text-text-tertiary">Floor plan</p>
            </div>
            <div className="rounded-md bg-white p-3 text-sm leading-6 text-text-secondary">
              <p><strong className="text-text-primary">Guest phone:</strong> +91 ***** {guest.phone?.slice(-5) || '43210'}</p>
              <p><strong className="text-text-primary">Responder:</strong> {alert.responderId?.name || 'Not assigned'}</p>
              <p><strong className="text-text-primary">AI action:</strong> {alert.guestAction || 'Awaiting classifier update'}</p>
            </div>
            <div className="rounded-md bg-white p-3">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-text-tertiary">Timeline</p>
              <div className="space-y-2 text-xs text-text-secondary">
                {(alert.events || []).slice(-4).map((e, i) => (
                  <p key={i} className="flex gap-2"><span className="mt-1 h-2 w-2 rounded-full bg-hotel" /><span><strong>{e.actor}:</strong> {e.action}</span></p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2 border-t border-slate-100 bg-white px-3 py-2">
        <button className="min-h-12 rounded-sm border border-slate-200 px-3 text-[13px] font-semibold text-text-secondary"><MapPinned size={14} className="inline" /> View Map</button>
        <button onClick={() => onBroadcast(alert)} className="min-h-12 rounded-sm bg-hotel px-3 text-[13px] font-semibold text-white"><Radio size={14} className="inline" /> Broadcast</button>
        <button onClick={() => onReport(alert)} className="min-h-12 rounded-sm border border-slate-200 px-3 text-[13px] font-semibold text-text-secondary"><FileText size={14} className="inline" /> Report</button>
      </div>
    </article>
  )
}
