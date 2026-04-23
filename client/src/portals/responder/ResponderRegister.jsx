import { useState } from 'react'
import { Flame, HeartPulse, Shield } from 'lucide-react'
import api from '../../api'

export default function ResponderRegister() {
  const [type, setType] = useState('fire')
  const [sent, setSent] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    await api.post('/auth/responder-register', { name: form.get('name'), email: form.get('email'), password: form.get('password'), responderType: type, coverageZones: ['600001', '600002'] })
    setSent(true)
  }
  return (
    <main className="min-h-screen bg-surface0 p-6 text-white">
      <form onSubmit={submit} className="mx-auto max-w-[430px] rounded-lg bg-surface1 p-6">
        <h1 className="text-2xl font-bold">Responder registration</h1>
        {['name', 'email', 'password'].map((id) => <label key={id} htmlFor={id} className="mt-4 block text-sm font-semibold capitalize">{id}<input id={id} name={id} type={id === 'password' ? 'password' : 'text'} className="mt-1 min-h-12 w-full rounded-md border border-white/10 bg-surface2 px-3" required /></label>)}
        <div className="mt-5 grid grid-cols-3 gap-2">{[['fire', Flame], ['medical', HeartPulse], ['police', Shield]].map(([id, Icon]) => <button type="button" key={id} onClick={() => setType(id)} className={`min-h-20 rounded-md border ${type === id ? 'border-responder bg-responder/20' : 'border-white/10 bg-surface2'}`}><Icon className="mx-auto" /><span className="text-sm capitalize">{id}</span></button>)}</div>
        <div className="mt-4 flex gap-2"><span className="rounded-full bg-white/10 px-3 py-1 text-sm">600001</span><span className="rounded-full bg-white/10 px-3 py-1 text-sm">600002</span></div>
        <button className="mt-5 min-h-12 w-full rounded-md bg-responder font-semibold">Submit for Verification</button>
        {sent && <p className="mt-4 text-sm text-violet-200">Verification request submitted.</p>}
      </form>
    </main>
  )
}
