import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api'

export default function HotelLogin() {
  const [email, setEmail] = useState('duty@hotelgrand.com')
  const [password, setPassword] = useState('demo123')
  const navigate = useNavigate()
  async function submit(e) {
    e.preventDefault()
    const { data } = await api.post('/auth/staff-login', { email, password })
    localStorage.setItem('cl_token', data.token)
    localStorage.setItem('cl_user', JSON.stringify(data.user))
    localStorage.setItem('cl_hotel', JSON.stringify(data.hotel))
    navigate('/hotel/dashboard')
  }
  return (
    <main className="grid min-h-screen place-items-center bg-light1 p-6">
      <form onSubmit={submit} className="w-full max-w-sm rounded-lg bg-white p-6 shadow-card">
        <h1 className="text-2xl font-bold">Hotel login</h1>
        <label htmlFor="email" className="mt-5 block text-sm font-semibold">Email<input id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 min-h-12 w-full rounded-md border px-3" /></label>
        <label htmlFor="password" className="mt-3 block text-sm font-semibold">Password<input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 min-h-12 w-full rounded-md border px-3" /></label>
        <button className="mt-5 min-h-12 w-full rounded-md bg-hotel font-semibold text-white">Sign in</button>
      </form>
    </main>
  )
}
