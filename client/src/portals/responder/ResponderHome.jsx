import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api'
import socket from '../../socket'
import useAuth from '../../hooks/useAuth'
import SeverityBadge from '../../components/SeverityBadge'

export default function ResponderHome() {
  const { user } = useAuth()
  const [available, setAvailable] = useState(user?.available ?? true)
  const navigate = useNavigate()
  useEffect(() => {
    if (!user) return
    socket.connect()
    socket.emit('join-responder', { responderId: user._id })
    socket.on('alert:created', (alert) => {
      try { new Audio('/alert.mp3').play().catch(() => {}) } catch {}
      localStorage.setItem('cl_incoming_alert', JSON.stringify(alert))
      navigate('/responder/incoming')
    })
    socket.on('alert:reopened', (payload) => { localStorage.setItem('cl_reopen_alert', JSON.stringify(payload)); navigate('/responder/reopen') })
    return () => { socket.removeAllListeners(); socket.disconnect() }
  }, [user, navigate])

  async function toggle() {
    const next = !available
    setAvailable(next)
    if (user?._id) await api.patch(`/users/${user._id}/availability`, { available: next }).catch(() => {})
  }

  return (
    <main className="min-h-screen bg-surface0 p-5 text-white">
      <header><h1 className="text-xl font-bold">CrisisLink</h1><p className="text-xs font-medium text-violet-300">Emergency Services</p></header>
      <section className="mt-6 rounded-xl bg-surface1 p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-white/50">Status</p><strong>{available ? 'AVAILABLE' : 'OFF DUTY'}</strong></div><button onClick={toggle} className={`h-12 w-24 rounded-full p-1 ${available ? 'bg-safe' : 'bg-surface2'}`} aria-label="Toggle availability"><span className={`block h-10 w-10 rounded-full bg-white transition ${available ? 'translate-x-12' : ''}`} /></button></div><p className="mt-3 text-sm text-white/50">Monitoring 2 hotels in zone</p></section>
      <section className="mt-4 rounded-lg bg-surface1 p-5"><h2 className="text-lg font-semibold">{user?.name || 'Fire Officer Rajan'}</h2><p className="text-sm text-white/50">Chennai Emergency Services</p><span className="mt-3 inline-block rounded-md bg-responder/20 px-3 py-1 text-sm text-violet-200">{user?.responderType || 'fire'}</span></section>
      <section className="mt-4 grid grid-cols-3 divide-x divide-white/10 rounded-lg bg-surface1 p-4 text-center"><div><strong className="font-mono text-[22px]">12</strong><p className="text-[11px] uppercase text-white/40">Incidents</p></div><div><strong className="font-mono text-[22px]">4.8</strong><p className="text-[11px] uppercase text-white/40">Avg min</p></div><div><strong className="font-mono text-[22px]">97%</strong><p className="text-[11px] uppercase text-white/40">Reliability</p></div></section>
      <section className="mt-6"><h2 className="font-semibold">Recent alerts</h2>{['Hotel Grand · Floor 3', 'Hotel Grand · Floor 7', 'Hotel Grand · Floor 1'].map((t, i) => <div key={t} className="flex min-h-14 items-center gap-3 border-b border-white/10"><SeverityBadge severity={i === 2 ? 'high' : 'critical'} /><span className="text-sm text-white/70">{t}</span></div>)}</section>
    </main>
  )
}
