import { Bell, Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function GuestEnableAlerts() {
  const navigate = useNavigate()
  async function enable() {
    if ('Notification' in window) await Notification.requestPermission()
    navigate('/guest/home')
  }
  const iphone = /iPhone|iPad/.test(navigator.userAgent)
  return (
    <main className="mx-auto min-h-screen max-w-[430px] bg-white px-6 pt-12">
      <div className="flex justify-center gap-2"><span className="h-2 w-2 rounded-full bg-light2" /><span className="h-2 w-2 rounded-full bg-guest" /></div>
      <div className="mt-12 grid place-items-center"><div className="grid h-[72px] w-[72px] place-items-center rounded-lg bg-guest/10 text-guest"><Bell size={38} /></div></div>
      <h1 className="mt-8 text-center text-2xl font-bold">Enable emergency alerts</h1>
      <div className="mt-8 space-y-4">{['Responder arrival updates', 'Hotel broadcast messages', 'Safety confirmation prompt'].map((t) => <p key={t} className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-full bg-safe text-white"><Check size={14} /></span>{t}</p>)}</div>
      {iphone && <div className="mt-6 rounded-md bg-high-bg p-4 text-sm text-high">On iPhone, use Share, then Add to Home Screen for fastest access.</div>}
      <button onClick={enable} className="mt-8 min-h-14 w-full rounded-md bg-guest font-semibold text-white">Enable Emergency Alerts</button>
      <button onClick={() => navigate('/guest/home')} className="mt-3 min-h-11 w-full text-text-tertiary underline">Skip - I'll check my phone</button>
    </main>
  )
}
