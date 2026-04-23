import { useState } from 'react'
import api from '../../api'

export default function HotelRegister() {
  const [form, setForm] = useState({ name: 'Hotel Grand', email: 'admin@hotelgrand.com', password: 'demo123', street: 'Anna Salai', city: 'Chennai', postcode: '600001', lat: 13.0827, lng: 80.2707 })
  const [result, setResult] = useState(null)
  async function submit(e) {
    e.preventDefault()
    const { data } = await api.post('/auth/hotel-register', form)
    setResult(data)
    localStorage.setItem('cl_token', data.token)
    localStorage.setItem('cl_user', JSON.stringify(data.user))
    localStorage.setItem('cl_hotel', JSON.stringify(data.hotel))
  }
  return (
    <main className="grid min-h-screen place-items-center bg-light1 p-6">
      <form onSubmit={submit} className="w-full max-w-[480px] rounded-lg bg-white p-6 shadow-card">
        <h1 className="text-2xl font-bold">Register hotel</h1>
        {Object.keys(form).map((id) => <label key={id} htmlFor={id} className="mt-3 block text-sm font-semibold capitalize">{id}<input id={id} type={id === 'password' ? 'password' : ['lat', 'lng'].includes(id) ? 'number' : 'text'} step="any" value={form[id]} onChange={(e) => setForm({ ...form, [id]: e.target.value })} className="mt-1 min-h-12 w-full rounded-md border px-3" /></label>)}
        <p className="mt-2 text-xs text-text-tertiary">Find on Google Maps - right-click - Copy coordinates</p>
        <label className="mt-4 flex gap-2 text-sm"><input type="checkbox" required /> I confirm this is an official hospitality property</label>
        <button className="mt-4 min-h-12 w-full rounded-md bg-hotel font-semibold text-white">Register</button>
        {result && <div className="mt-5 text-center"><p className="font-mono text-3xl font-bold">{result.hotelCode}</p><img alt="Hotel QR code" className="mx-auto mt-3 h-40 w-40" src={result.qrDataUrl} /><button type="button" className="mt-3 min-h-12 rounded-md border px-4">Download QR Code</button><button type="button" onClick={() => navigator.clipboard.writeText(result.hotelCode)} className="ml-2 min-h-12 rounded-md border px-4">Copy Code</button></div>}
      </form>
    </main>
  )
}
