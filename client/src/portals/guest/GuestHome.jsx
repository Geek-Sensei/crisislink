import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import api from '../../api'
import socket from '../../socket'
import useAuth from '../../hooks/useAuth'
import LoadingSpinner from '../../components/LoadingSpinner'
import GuestSafetyModal from './GuestSafetyModal'

const typeOptions = [
  { id: 'fire', label: 'Fire', hint: 'Smoke, heat, alarms', mark: 'F', active: 'border-critical bg-critical-bg text-critical' },
  { id: 'medical', label: 'Medical', hint: 'Injury or breathing', mark: 'M', active: 'border-safe bg-safe-bg text-safe' },
  { id: 'security', label: 'Security', hint: 'Threat or intruder', mark: 'S', active: 'border-responder bg-violet-50 text-responder' },
]

export default function GuestHome() {
  const { user, hotel } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState('fire')
  const [description, setDescription] = useState('smoke under the door, very thick')
  const [sending, setSending] = useState(false)
  const [banner, setBanner] = useState('')
  const [safetyAlert, setSafetyAlert] = useState(null)

  useEffect(() => {
    if (!hotel || !user) return
    socket.connect()
    socket.emit('join-hotel', { hotelCode: hotel.hotelCode, floor: user.floor, userId: user._id })
    socket.on('broadcast:floor', ({ message }) => setBanner(message))
    socket.on('safety:ping', ({ alertId }) => setSafetyAlert(alertId))
    return () => { socket.removeAllListeners(); socket.disconnect() }
  }, [hotel, user])

  const retryPending = useCallback(async () => {
    const pending = localStorage.getItem('cl_pending_alert')
    if (!pending) return
    try {
      const { data } = await api.post('/alerts/classify', JSON.parse(pending))
      localStorage.removeItem('cl_pending_alert')
      localStorage.setItem('cl_active_alert', JSON.stringify(data))
      navigate('/guest/track')
    } catch {}
  }, [navigate])

  useEffect(() => {
    window.addEventListener('online', retryPending)
    return () => window.removeEventListener('online', retryPending)
  }, [retryPending])

  async function sendAlert() {
    const payload = { type, description, floor: user.floor, room: user.room, hotelId: hotel._id, raisedBy: user._id }
    setSending(true)
    await new Promise((r) => setTimeout(r, 800))
    try {
      const { data } = await api.post('/alerts/classify', payload)
      localStorage.setItem('cl_active_alert', JSON.stringify(data))
      navigate('/guest/track')
    } catch {
      localStorage.setItem('cl_pending_alert', JSON.stringify(payload))
      setBanner("You're offline - alert will send when connection returns.")
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="safe-noise mx-auto min-h-screen max-w-[430px] bg-white pb-24">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-100 bg-white/95 px-5 backdrop-blur">
        <strong className="tracking-tight">CrisisLink</strong>
        <span className="rounded-full bg-guest/10 px-3 py-1 text-xs font-bold text-guest">{hotel?.name} &middot; Floor {user?.floor}</span>
      </header>
      <div aria-live="polite">{banner && <div className="animate-slide-in-top bg-high px-5 py-3 text-sm font-semibold text-white">{banner}</div>}</div>

      <section className="mx-5 mt-5 rounded-lg border border-teal-100 bg-white p-5 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-guest text-xl font-bold text-white">{user?.name?.[0] || 'P'}</span>
          <div>
            <h1 className="text-xl font-bold">Hi {user?.name || 'Priya'}</h1>
            <p className="font-mono text-sm text-text-secondary">Room {user?.room} &middot; Floor {user?.floor}</p>
          </div>
        </div>
        <div className="mt-4 rounded-md bg-safe-bg p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-safe"><CheckCircle2 size={15} />Safety briefing</p>
          <p className="mt-2 text-sm leading-6 text-text-secondary">Your nearest emergency exit is the stairwell at the end of the corridor to your right. In any emergency, go to Assembly Point A in the front car park.</p>
        </div>
      </section>

      <section className="px-5 pt-6">
        <p className="mb-3 text-center text-sm font-semibold text-text-secondary">Need help now?</p>
        <button onClick={() => setOpen(true)} aria-label="Raise emergency alert - tap once to call for help" className="relative flex min-h-[156px] w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-critical text-white shadow-critical animate-panic-pulse">
          <span className="absolute inset-x-8 top-0 h-px bg-white/35" />
          <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-white/35 text-xl font-black">!</span>
          <span className="mt-2 text-[34px] font-black leading-none tracking-wide">RAISE ALERT</span>
          <span className="mt-2 text-[13px] opacity-80">Tap once - help is called immediately</span>
        </button>

        {open && (
          <div className="mt-5 animate-slide-in-top space-y-4">
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-card">
              <p className="mb-3 text-sm font-bold">What is happening?</p>
              <div className="space-y-2">
                {typeOptions.map(({ id, mark, label, hint, active }) => (
                  <button key={id} onClick={() => setType(id)} className={`flex min-h-[72px] w-full items-center gap-3 rounded-md border-2 px-4 text-left transition ${type === id ? active : 'border-slate-200 bg-white text-text-primary'}`}>
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-current font-black">{mark}</span>
                    <span><strong className="block">{label}</strong><span className="text-xs opacity-70">{hint}</span></span>
                  </button>
                ))}
              </div>
            </div>
            <label htmlFor="description" className="block text-sm font-bold">Tell us what you see or smell</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Example: smoke under the door, very thick" className="h-24 w-full resize-none rounded-md border border-slate-200 bg-white p-4 text-base shadow-card" />
            <button onClick={sendAlert} disabled={sending} className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-md bg-text-primary text-[17px] font-bold text-white">
              {sending && <LoadingSpinner />} {sending ? 'Sending alert...' : 'Send Alert Now'}
            </button>
          </div>
        )}
      </section>

      <nav className="fixed bottom-0 left-1/2 z-20 grid h-16 w-full max-w-[430px] -translate-x-1/2 grid-cols-3 border-t border-slate-100 bg-white text-xs font-semibold text-text-tertiary shadow-[0_-8px_24px_rgba(15,23,42,0.06)]">
        <button className="text-guest"><span className="mx-auto block text-base">⌂</span>Home</button>
        <button onClick={() => navigate('/guest/track')}><span className="mx-auto block text-base">↗</span>Track</button>
        <button><span className="mx-auto block text-base">◉</span>Safe</button>
      </nav>
      {safetyAlert && <GuestSafetyModal alertId={safetyAlert} user={user} onClose={() => setSafetyAlert(null)} />}
    </main>
  )
}
