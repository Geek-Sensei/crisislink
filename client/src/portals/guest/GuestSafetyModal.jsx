import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import socket from '../../socket'
import api from '../../api'

export default function GuestSafetyModal({ alertId, user, onClose }) {
  const [left, setLeft] = useState(60)
  useEffect(() => {
    const timer = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (left === 0) confirmSafe()
  }, [left])

  async function confirmSafe() {
    socket.emit('safety:confirm', { alertId, userId: user?._id })
    try { await api.patch(`/alerts/${alertId}/confirm-safe`) } catch {}
    onClose('safe')
  }

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-900/75 p-5 backdrop-blur" role="dialog" aria-modal="true">
      <div className="mx-auto mt-12 max-w-[430px] rounded-xl bg-white px-7 py-8 text-center">
        <ShieldCheck className="mx-auto text-safe" size={72} />
        <h2 className="mt-4 text-2xl font-bold">You're safe now</h2>
        <p className="mt-2 text-text-secondary">The responder marked the incident resolved. Please confirm your status.</p>
        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-light2">
          <div className="h-full bg-guest" style={{ width: `${(left / 60) * 100}%`, transition: 'width 1s linear' }} />
        </div>
        <p className="mt-2 text-sm text-text-tertiary">Auto-checking in {left}s</p>
        <button onClick={confirmSafe} className="mt-6 min-h-[60px] w-full rounded-md bg-safe text-[19px] font-bold text-white">I Am Safe</button>
        <button onClick={() => onClose('help')} className="mt-3 min-h-[52px] w-full rounded-md bg-critical-bg font-semibold text-critical">I Still Need Help</button>
      </div>
    </div>
  )
}
