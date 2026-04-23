import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock, ShieldCheck } from 'lucide-react'
import MapView from '../../components/MapView'
import SeverityBadge from '../../components/SeverityBadge'
import StatusPill from '../../components/StatusPill'
import socket from '../../socket'
import useAuth from '../../hooks/useAuth'
import GuestSafetyModal from './GuestSafetyModal'

export default function GuestTrack() {
  const { user, hotel } = useAuth()
  const navigate = useNavigate()
  const [alert, setAlert] = useState(() => JSON.parse(localStorage.getItem('cl_active_alert') || 'null'))
  const [eta, setEta] = useState('9 min')
  const [responder, setResponder] = useState([13.1007, 80.2887])
  const [safetyAlert, setSafetyAlert] = useState(null)
  const center = [hotel?.lat || 13.0827, hotel?.lng || 80.2707]

  useEffect(() => {
    if (!hotel || !user) return
    socket.connect()
    socket.emit('join-hotel', { hotelCode: hotel.hotelCode, floor: user.floor, userId: user._id })
    socket.on('location:update', ({ lat, lng, eta }) => { setResponder([lat, lng]); setEta(eta) })
    socket.on('alert:accepted', ({ responder }) => setAlert((a) => ({ ...a, status: 'accepted', responderId: responder })))
    socket.on('alert:classified', ({ alert }) => {
      setAlert(alert)
      localStorage.setItem('cl_active_alert', JSON.stringify(alert))
    })
    socket.on('safety:ping', ({ alertId }) => setSafetyAlert(alertId))
    return () => { socket.removeAllListeners(); socket.disconnect() }
  }, [hotel, user])

  return (
    <main className="min-h-screen bg-white">
      <header className="absolute left-0 right-0 top-0 z-[500] flex h-16 items-center gap-3 bg-white/90 px-5 backdrop-blur">
        <button onClick={() => navigate('/guest/home')} aria-label="Back to guest home" className="grid h-12 w-12 place-items-center rounded-full bg-white shadow-card"><ArrowLeft size={22} /></button>
        <div><p className="text-sm font-bold text-text-primary">Live rescue tracking</p><p className="font-mono text-xs text-text-secondary">Hotel notified &middot; responder en route</p></div>
      </header>
      <section className="h-[52vh]"><MapView center={center} hotelMarker={center} responderMarker={responder} theme="light" /></section>
      <section className="-mt-6 rounded-t-xl bg-white px-6 pb-8 pt-4 shadow-[0_-16px_40px_rgba(15,23,42,0.10)]" style={{ animation: 'panel-rise 420ms ease both' }}>
        <div className="mx-auto h-1 w-9 rounded-full bg-slate-200" />
        <div className="mt-6 flex items-end justify-between">
          <div><p className="flex items-center gap-2 text-text-secondary"><Clock size={16} />Responder arriving in</p><p className="mt-1 text-sm text-text-tertiary">Stay reachable on this screen.</p></div>
          <strong className="font-mono text-[34px] leading-none">{eta}</strong>
        </div>
        <div className="mt-4 text-center"><StatusPill status={alert?.status === 'open' ? 'accepted' : alert?.status || 'accepted'} /></div>
        <hr className="my-5" />
        <div className="flex items-center gap-2"><SeverityBadge severity={alert?.severity || 'critical'} /><span className="font-mono text-sm">Floor {alert?.floor || user?.floor} &middot; Room {alert?.room || user?.room}</span></div>
        <div className="mt-4 rounded-md border-l-4 border-high bg-high-bg p-4">
          <p className="text-[10px] font-bold text-high">YOUR ACTION</p>
          <p className="mt-1 text-[15px] font-semibold leading-6 text-amber-900">{alert?.guestAction || 'Stay low, cover your mouth, and move toward the nearest stairwell.'}</p>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-card">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-responder text-sm font-bold text-white">FR</span>
          <div className="flex-1"><strong>{alert?.responderId?.name || 'Fire Officer Rajan'}</strong><p className="text-sm text-text-secondary">Emergency Services</p></div>
          <ShieldCheck className="text-safe" size={24} />
        </div>
        <div className="mt-4 rounded-md bg-safe-bg p-3 text-sm font-medium text-safe"><CheckCircle2 className="mr-2 inline" size={17} />Hotel staff can see your alert and room.</div>
      </section>
      {safetyAlert && <GuestSafetyModal alertId={safetyAlert} user={user} onClose={() => setSafetyAlert(null)} />}
    </main>
  )
}
