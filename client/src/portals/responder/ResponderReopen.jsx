import { useNavigate } from 'react-router-dom'

export default function ResponderReopen() {
  const navigate = useNavigate()
  const payload = JSON.parse(localStorage.getItem('cl_reopen_alert') || '{}')
  return (
    <main className="flex min-h-screen flex-col justify-between bg-high px-7 py-14 text-white">
      <section><p className="text-xs font-black uppercase tracking-[0.12em]">Follow-up required</p><h1 className="mt-8 text-[28px] font-bold">Room {payload.room || 604} - {payload.guestName || 'Priya Sharma'}</h1><p className="mt-6 text-white/80">No safety confirmation after 60 seconds.</p><p className="mt-2 text-white/80">Please verify this guest in person.</p></section>
      <button onClick={() => navigate('/responder/active')} className="min-h-[68px] w-full rounded-xl bg-white text-xl font-black text-high">ACKNOWLEDGED</button>
    </main>
  )
}
