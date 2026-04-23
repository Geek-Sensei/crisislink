import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Clock, MapPin } from 'lucide-react'
import socket from '../../socket'
import useAuth from '../../hooks/useAuth'
import LoadingSpinner from '../../components/LoadingSpinner'

const tone = {
  fire: { bg: 'bg-critical', text: 'text-critical', label: 'FIRE' },
  medical: { bg: 'bg-emerald-700', text: 'text-emerald-700', label: 'MEDICAL' },
  security: { bg: 'bg-violet-950', text: 'text-violet-950', label: 'SECURITY' },
  general: { bg: 'bg-critical', text: 'text-critical', label: 'GENERAL' },
}

export default function ResponderIncomingAlert() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [alert] = useState(() => JSON.parse(localStorage.getItem('cl_incoming_alert') || '{}'))
  const [left, setLeft] = useState(30)
  const [loading, setLoading] = useState(false)
  const type = alert.type || 'fire'
  const activeTone = tone[type] || tone.fire

  useEffect(() => {
    const timer = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (left === 0) navigate('/responder/home')
  }, [left, navigate])

  async function accept() {
    setLoading(true)
    socket.connect()
    socket.emit('join-responder', { responderId: user?._id })
    socket.emit('alert:accept', { alertId: alert._id, responderId: user?._id })
    localStorage.setItem('cl_active_response', JSON.stringify(alert))
    await new Promise((r) => setTimeout(r, 500))
    navigate('/responder/active')
  }

  return (
    <main className={`relative flex min-h-screen overflow-hidden ${activeTone.bg} px-7 pb-10 pt-12 text-white`}>
      <div className="pointer-events-none absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.22) 0 2px, transparent 2px 18px)' }} />
      <div className="pointer-events-none absolute -left-24 top-0 h-[140%] w-24 bg-white/40 blur-2xl" style={{ animation: 'emergency-sweep 3.2s ease-in-out infinite' }} />
      <div className="relative z-10 flex min-h-full w-full flex-col justify-between text-center">
        <section>
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-full border border-white/35 bg-black/10" style={{ animation: 'alert-breathe 1.8s ease-in-out infinite' }}>
            <AlertTriangle size={56} strokeWidth={2.4} />
          </div>
          <p className="mt-8 text-[11px] font-black uppercase tracking-[0.16em] text-white/75">Incoming Alert</p>
          <h1 aria-live="assertive" className="mt-7 text-[clamp(64px,22vw,104px)] font-black uppercase leading-[0.82] tracking-[-0.04em]">{activeTone.label}</h1>
        </section>

        <section className="mx-auto w-full max-w-sm">
          <h2 className="text-[26px] font-semibold tracking-tight">{alert.hotelId?.name || 'Hotel Grand'}</h2>
          <p className="mt-3 flex items-center justify-center gap-2 font-mono text-xl text-white/85">
            <MapPin size={20} />Floor {alert.floor || 6} &middot; Room {alert.room || 604}
          </p>
          <p className="mt-2 text-sm text-white/65">Reported by {alert.raisedBy?.name || 'Priya Sharma'}</p>
          {alert.description && <p className="mt-5 rounded-md border border-white/10 bg-black/20 p-4 text-left text-[15px] italic leading-6 text-white/90">{alert.description}</p>}
          <div className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-black/20 px-4 text-sm text-white/75">
            <Clock size={15} />
            AI dispatch score: {alert.dispatchScore || 98}/100
          </div>
        </section>

        <section>
          <button onClick={accept} className={`flex min-h-[76px] w-full items-center justify-center gap-2 rounded-xl bg-white text-[26px] font-black uppercase ${activeTone.text} shadow-[0_16px_48px_rgba(0,0,0,0.22)] active:scale-[0.97]`}>
            {loading && <LoadingSpinner dark />}Accept
          </button>
          <button onClick={() => navigate('/responder/home')} className="mt-4 min-h-[52px] w-full rounded-lg border border-white/28 bg-white/10 text-base font-semibold uppercase tracking-wide text-white/75">Decline</button>
          <p className="mt-4 text-xs font-medium text-white/50">Passing to next unit in {left}s</p>
        </section>
      </div>
    </main>
  )
}
