import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Lock } from 'lucide-react'
import api from '../../api'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function GuestCheckin() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: 'Priya Sharma', phone: '+91 98765 43210', room: '604', hotelCode: params.get('code') || 'GRAND1' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/guest-checkin', { ...form, hotelCode: form.hotelCode.toUpperCase() })
      localStorage.setItem('cl_token', data.token)
      localStorage.setItem('cl_user', JSON.stringify(data.user))
      localStorage.setItem('cl_hotel', JSON.stringify(data.hotel))
      navigate('/guest/enable-alerts')
    } catch (err) {
      setError(err.response?.data?.error || 'Check-in failed. Please confirm the hotel code and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-[430px] flex-col justify-center bg-white px-6">
      <h1 className="text-3xl font-bold text-text-primary">Guest check-in</h1>
      <p className="mt-2 text-text-secondary">Emergency access for your stay.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {['name', 'phone', 'room'].map((id) => (
          <label key={id} className="block text-sm font-semibold capitalize" htmlFor={id}>
            {id}
            <input id={id} type={id === 'phone' ? 'tel' : 'text'} value={form[id]} placeholder={id === 'phone' ? '+91 98765 43210' : ''} onChange={(e) => setForm({ ...form, [id]: e.target.value })} className="mt-2 min-h-14 w-full rounded-md border border-slate-200 px-4 text-base" required />
            {id === 'room' && <span className="mt-1 block text-xs font-normal text-text-tertiary">Floor is detected automatically from your room number</span>}
          </label>
        ))}
        <label className="block text-sm font-semibold" htmlFor="hotelCode">
          Hotel code
          <span className="relative mt-2 block">
            <input id="hotelCode" value={form.hotelCode} onChange={(e) => setForm({ ...form, hotelCode: e.target.value.toUpperCase() })} className="min-h-14 w-full rounded-md border border-green-200 bg-[#F0FDF4] px-4 uppercase" required />
            <CheckCircle2 className="absolute right-4 top-4 text-safe" size={20} />
          </span>
        </label>
        {error && <p className="rounded-md bg-critical-bg p-3 text-sm font-semibold text-critical" role="alert">{error}</p>}
        <button disabled={loading} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-md bg-guest text-[17px] font-semibold text-white disabled:opacity-70">
          {loading && <LoadingSpinner />}
          {loading ? 'Checking in...' : 'Check In'}
        </button>
      </form>
      <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-text-tertiary"><Lock size={14} /> Only used for emergency alerts during your stay</p>
    </main>
  )
}
