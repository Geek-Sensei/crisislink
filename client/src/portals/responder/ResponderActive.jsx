import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock, Map, Navigation, Siren } from 'lucide-react'
import MapView from '../../components/MapView'
import SeverityBadge from '../../components/SeverityBadge'
import StatusPill from '../../components/StatusPill'
import socket from '../../socket'

export default function ResponderActive() {
  const navigate = useNavigate()
  const [alert] = useState(() => JSON.parse(localStorage.getItem('cl_active_response') || '{}'))
  const [eta, setEta] = useState('9 min')
  const hotel = alert.hotelId || { lat: 13.0827, lng: 80.2707, name: 'Hotel Grand' }
  const [responder, setResponder] = useState([hotel.lat + 0.018, hotel.lng + 0.018])

  useEffect(() => {
    socket.connect()
    socket.on('location:update', ({ lat, lng, eta }) => { setResponder([lat, lng]); setEta(eta) })
    socket.on('alert:reopened', (payload) => { localStorage.setItem('cl_reopen_alert', JSON.stringify(payload)); navigate('/responder/reopen') })
    return () => { socket.removeAllListeners(); socket.disconnect() }
  }, [navigate])

  function resolve() {
    socket.emit('alert:resolve', { alertId: alert._id })
  }

  return (
    <main className="min-h-screen bg-surface0 text-white">
      <header className="absolute left-0 right-0 top-0 z-[500] flex min-h-20 items-center gap-4 bg-responder px-5 pt-3 shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
        <button onClick={() => navigate('/responder/home')} aria-label="Back to responder home" className="grid h-12 w-12 place-items-center rounded-full bg-white/10">
          <ArrowLeft size={24} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[22px] font-bold tracking-tight">En Route to Incident</h1>
          <p className="truncate font-mono text-sm text-white/75">{hotel.name || 'Hotel Grand'} &middot; Floor {alert.floor || 6}, Room {alert.room || 604}</p>
        </div>
        <div className="grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-white/10 text-xs font-black">SOS</div>
      </header>

      <section className="h-[52vh] pt-20">
        <MapView center={[hotel.lat, hotel.lng]} hotelMarker={[hotel.lat, hotel.lng]} responderMarker={responder} theme="dark" />
      </section>

      <section className="-mt-7 rounded-t-[28px] bg-surface1 px-6 pb-10 pt-5 shadow-[0_-18px_48px_rgba(0,0,0,0.45)]" style={{ animation: 'panel-rise 420ms ease both' }}>
        <div className="mx-auto h-1 w-9 rounded-full bg-white/20" />
        <div className="mt-5 flex items-center justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm text-white/50"><Clock size={15} />ETA</p>
            <strong className="font-mono text-[42px] leading-none">{eta}</strong>
            <p className="mt-1 text-sm text-white/45">2.1 km away</p>
          </div>
          <div className="grid h-28 w-28 place-items-center rounded-full border-[7px] border-responder bg-white/5">
            <Siren className="text-violet-200" size={34} />
            <span className="-mt-8 text-xs font-bold text-white/50">ETA</span>
          </div>
        </div>
        <div className="mt-4"><StatusPill status="onScene" dark /></div>
        <hr className="my-5 border-white/10" />
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-critical-bg text-critical"><Siren size={30} /></span>
            <div>
              <div className="flex items-center gap-2"><span className="font-black uppercase tracking-wide">{alert.type || 'fire'}</span><SeverityBadge severity={alert.severity || 'critical'} /></div>
              <p className="mt-1 font-mono text-sm text-white/60">{hotel.name || 'Hotel Grand'} &middot; Floor {alert.floor || 6} &middot; Room {alert.room || 604}</p>
            </div>
          </div>
        </div>
        <button className="mt-5 min-h-[52px] w-full rounded-md border border-violet-400/50 bg-violet-500/20 font-bold uppercase tracking-wide text-violet-200">
          <Map className="mr-2 inline" />View Floor {alert.floor || 6} Plan
        </button>
        <div className="mt-4 border-l-4 border-responder bg-white/5 p-4 text-sm leading-6 text-white/75">{alert.guestAction || 'Stay low, cover your mouth, and move toward the nearest stairwell.'}</div>
        <div className="mt-5 flex gap-3">
          <button onClick={() => socket.emit('alert:on-scene', { alertId: alert._id })} className="min-h-[52px] flex-1 rounded-md bg-white/10 font-semibold">ON SCENE</button>
          <button onClick={resolve} className="min-h-[52px] flex-[2] rounded-md bg-safe font-bold"><CheckCircle2 className="mr-2 inline" />MARK RESOLVED</button>
        </div>
        <button className="mt-3 min-h-[52px] w-full rounded-md border border-white/10 bg-white/[0.03] font-semibold text-white/70"><Navigation className="mr-2 inline" size={18} />Keep Navigation Open</button>
      </section>
    </main>
  )
}
