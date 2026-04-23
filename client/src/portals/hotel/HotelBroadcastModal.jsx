import { useState } from 'react'
import api from '../../api'

const presets = [
  'Evacuate your floor immediately via the nearest stairwell.',
  'Remain in your room. Do not open your door until further notice.',
  'The situation has been resolved. You may resume normal activity.',
]

export default function HotelBroadcastModal({ alert, onClose }) {
  const [floor, setFloor] = useState(alert?.floor || 6)
  const [message, setMessage] = useState(presets[0])
  const [sent, setSent] = useState(false)
  async function send() {
    await api.post(`/alerts/${alert._id}/broadcast`, { floor, message })
    setSent(true)
  }
  return (
    <div className="fixed inset-0 z-[1000] grid place-items-center bg-slate-900/40 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-raised">
        <h2 className="text-xl font-bold">Broadcast to guests</h2>
        <div className="mt-5 grid grid-cols-2 rounded-md border p-1">
          <button onClick={() => setFloor(alert?.floor || 6)} className={`min-h-12 rounded-sm ${floor !== 'all' ? 'bg-hotel text-white' : ''}`}>Floor {alert?.floor || 6}</button>
          <button onClick={() => setFloor('all')} className={`min-h-12 rounded-sm ${floor === 'all' ? 'bg-hotel text-white' : ''}`}>All floors</button>
        </div>
        <div className="mt-4 space-y-2">{presets.map((p) => <button key={p} onClick={() => setMessage(p)} className={`min-h-12 w-full rounded-md border p-3 text-left text-sm ${message === p ? 'border-hotel bg-blue-50' : 'border-slate-200'}`}>{p}</button>)}</div>
        <label htmlFor="customBroadcast" className="mt-4 block text-sm font-semibold">Custom message</label>
        <textarea id="customBroadcast" maxLength={160} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-2 h-24 w-full resize-none rounded-md border p-3" />
        <p className="text-right text-xs text-text-tertiary">{message.length}/160</p>
        <div className="mt-4 flex gap-3"><button onClick={onClose} className="min-h-12 flex-1 rounded-md border">Close</button><button onClick={send} className={`min-h-12 flex-1 rounded-md text-white ${sent ? 'bg-safe' : 'bg-hotel'}`}>{sent ? 'Sent to 4 guests' : 'Send to 4 guests'}</button></div>
      </div>
    </div>
  )
}
