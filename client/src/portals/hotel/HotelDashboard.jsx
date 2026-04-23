import { useEffect, useMemo, useState } from 'react'
import { BellRing, Building2, ClipboardList, LogOut, Megaphone, ShieldCheck, Users } from 'lucide-react'
import api from '../../api'
import socket from '../../socket'
import useAuth from '../../hooks/useAuth'
import AlertCard from '../../components/AlertCard'
import MapView from '../../components/MapView'
import HotelBroadcastModal from './HotelBroadcastModal'

export default function HotelDashboard() {
  const { user, hotel } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [broadcastAlert, setBroadcastAlert] = useState(null)
  const [report, setReport] = useState(null)
  const active = alerts.filter((a) => a.status !== 'resolved')
  const critical = alerts.filter((a) => a.severity === 'critical' && a.status !== 'resolved').length
  const high = alerts.filter((a) => a.severity === 'high' && a.status !== 'resolved').length

  useEffect(() => {
    api.get('/alerts').then(({ data }) => setAlerts(data))
  }, [])

  useEffect(() => {
    if (!hotel) return
    socket.connect()
    socket.emit('join-hotel', { hotelCode: hotel.hotelCode, userId: user?._id })
    socket.on('alert:created', (alert) => setAlerts((a) => [alert, ...a]))
    socket.on('alert:classified', ({ alert }) => setAlerts((a) => a.map((x) => x._id === alert._id ? alert : x)))
    socket.on('alert:accepted', ({ alertId, responder }) => setAlerts((a) => a.map((x) => x._id === alertId ? { ...x, status: 'accepted', responderId: responder, eta: '9 min' } : x)))
    socket.on('location:update', ({ eta }) => setAlerts((a) => a.map((x) => x.status === 'accepted' ? { ...x, eta } : x)))
    socket.on('safety:confirm', ({ alertId }) => setAlerts((a) => a.map((x) => x._id === alertId ? { ...x, status: 'resolved', safetyConfirmed: true } : x)))
    return () => { socket.removeAllListeners(); socket.disconnect() }
  }, [hotel, user])

  const metrics = useMemo(() => [
    { label: 'Active Alerts', value: active.length, sub: `${critical} critical / ${high} high`, tone: active.length ? 'text-critical' : 'text-safe', icon: BellRing },
    { label: 'Guests Checked In', value: 4, sub: 'Floor 6: 4 guests', tone: 'text-text-primary', icon: Users },
    { label: 'Responders Active', value: active.some((a) => a.responderId) ? 1 : 0, sub: active[0]?.eta || 'Fire + EMS ready', tone: 'text-text-primary', icon: ShieldCheck },
    { label: 'Unconfirmed Safe', value: active.length ? 4 : 0, sub: active.length ? '4 awaiting check-in' : 'All clear', tone: active.length ? 'text-high' : 'text-safe', icon: ClipboardList },
  ], [active.length, critical, high, active])

  async function generateReport(alert) {
    const { data } = await api.post(`/alerts/${alert._id}/report`)
    setReport(data.incidentReport)
  }

  return (
    <main className="min-h-screen bg-light1 md:grid md:grid-cols-[260px_1fr]">
      <aside className="hidden bg-slate-900 p-6 text-white md:block">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-md bg-hotel"><Building2 size={22} /></div>
          <div><h1 className="text-xl font-bold">CrisisLink</h1><p className="text-xs text-white/50">{hotel?.name || 'Hotel Grand'}</p></div>
        </div>
        <p className="mt-5 rounded-md border border-white/10 bg-white/10 p-2 font-mono text-sm tracking-widest">{hotel?.hotelCode || 'GRAND1'}</p>
        <nav className="mt-8 space-y-1">
          {['Dashboard', 'Active Alerts', 'Floor Map', 'Guests', 'Reports', 'Settings'].map((n, i) => (
            <p key={n} className={`flex min-h-11 items-center rounded-md px-3 text-sm font-semibold ${i === 0 ? 'bg-white/12 text-white' : 'text-white/60'}`}>
              {n}
              {n === 'Active Alerts' && active.length > 0 && <span className="ml-auto rounded-full bg-critical px-2 py-0.5 text-xs text-white">{active.length}</span>}
            </p>
          ))}
        </nav>
        <div className="absolute bottom-6 left-6 right-6 border-t border-white/10 pt-4">
          <p className="text-sm font-semibold text-white/85">{user?.name || 'Duty Manager Anil Kumar'}</p>
          <p className="text-xs text-white/45">hotel_staff</p>
          <button className="mt-3 flex min-h-10 items-center gap-2 text-sm text-white/55"><LogOut size={15} />Logout</button>
        </div>
      </aside>

      <section className="operations-grid">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur">
          <div>
            <h2 className="text-lg font-semibold">Dashboard</h2>
            <p className="text-xs font-medium text-text-tertiary">Live command centre - Chennai</p>
          </div>
          <button onClick={() => setBroadcastAlert(alerts[0] || active[0])} className="flex min-h-12 items-center gap-2 rounded-md border border-hotel px-4 font-semibold text-hotel">
            <Megaphone size={17} />Broadcast to All Floors
          </button>
        </header>

        <div className="p-8">
          <div className="grid gap-4 lg:grid-cols-4">
            {metrics.map(({ label, value, sub, tone, icon: Icon }) => (
              <div key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-card">
                <div className="flex items-center justify-between"><p className="text-sm font-semibold text-text-secondary">{label}</p><Icon className="text-text-tertiary" size={18} /></div>
                <strong className={`mt-2 block font-mono text-[34px] leading-none ${tone}`}>{value}</strong>
                <p className={`mt-2 text-xs font-bold uppercase tracking-wide ${tone}`}>{sub}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_420px]">
            <section>
              <div className="mb-3 flex items-center justify-between">
                <div><h3 className="text-xl font-bold">Active Alerts</h3><p className="text-sm text-text-secondary">Newest incidents and response state</p></div>
                <select className="min-h-11 rounded-md border border-slate-200 bg-white px-3 text-sm"><option>Newest first</option></select>
              </div>
              <div className="space-y-3">{alerts.map((alert) => <AlertCard key={alert._id} alert={alert} onBroadcast={setBroadcastAlert} onReport={generateReport} />)}</div>
            </section>

            <aside className="space-y-6">
              <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-card">
                <h3 className="font-bold">Floor 6 Safety Status</h3>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-light2"><div className="h-full w-1/4 rounded-full bg-safe" /></div>
                <div className="mt-3 flex justify-between text-sm"><span className="font-semibold text-safe">1 confirmed safe</span><span className="font-semibold text-high">{active.length ? 3 : 0} unconfirmed</span></div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {['604 Priya', '601 Arjun', '608 Riya', '612 Vikram'].map((g, i) => <div key={g} className={`rounded-md p-2 text-sm ${i === 0 && !active.length ? 'bg-safe-bg text-safe' : 'bg-high-bg text-high'}`}>{g}</div>)}
                </div>
                <button className="mt-4 min-h-12 w-full rounded-md bg-high-bg font-semibold text-high">Send Reminder to Unconfirmed</button>
              </section>
              <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-card">
                <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Live Map</h3><p className="text-xs font-semibold uppercase text-text-tertiary">Guest / responder / alert</p></div>
                <MapView height="340px" center={[hotel?.lat || 13.0827, hotel?.lng || 80.2707]} alertMarker={[hotel?.lat || 13.0827, hotel?.lng || 80.2707]} />
              </section>
            </aside>
          </div>
        </div>
      </section>

      {broadcastAlert && <HotelBroadcastModal alert={broadcastAlert} onClose={() => setBroadcastAlert(null)} />}
      {report && <div className="fixed inset-0 z-[1000] grid place-items-center bg-slate-900/40 p-4"><div className="max-h-[80vh] w-full max-w-2xl overflow-auto rounded-lg bg-white p-6"><h2 className="text-xl font-bold">Incident report</h2><pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-6">{report}</pre><button onClick={() => setReport(null)} className="mt-4 min-h-12 rounded-md bg-hotel px-5 text-white">Close</button></div></div>}
    </main>
  )
}
