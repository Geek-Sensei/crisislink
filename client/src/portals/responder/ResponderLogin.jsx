import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api'

export default function ResponderLogin() {
  const [email, setEmail] = useState('rajan@chn-fire.gov.in')
  const [password, setPassword] = useState('demo123')
  const navigate = useNavigate()
  async function submit(e) {
    e.preventDefault()
    const { data } = await api.post('/auth/responder-login', { email, password })
    localStorage.setItem('cl_token', data.token)
    localStorage.setItem('cl_user', JSON.stringify(data.user))
    navigate('/responder/home')
  }
  return (
    <main className="grid min-h-screen place-items-center bg-surface0 p-6 text-white">
      <form onSubmit={submit} className="w-full max-w-sm rounded-lg bg-surface1 p-6 shadow-dark-card">
        <h1 className="text-2xl font-bold">Responder login</h1>
        <label htmlFor="email" className="mt-5 block text-sm font-semibold">Email<input id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 min-h-12 w-full rounded-md border border-white/10 bg-surface2 px-3 text-white" /></label>
        <label htmlFor="password" className="mt-3 block text-sm font-semibold">Password<input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 min-h-12 w-full rounded-md border border-white/10 bg-surface2 px-3 text-white" /></label>
        <button className="mt-5 min-h-12 w-full rounded-md bg-responder font-semibold text-white">Sign in</button>
      </form>
    </main>
  )
}
