import { useEffect, useState } from 'react'
import api from '../api'

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('cl_user') || 'null')
  } catch {
    return null
  }
}

export default function useAuth() {
  const [user, setUser] = useState(getStoredUser())
  const [hotel, setHotel] = useState(() => JSON.parse(localStorage.getItem('cl_hotel') || 'null'))

  useEffect(() => {
    if (!localStorage.getItem('cl_token')) return
    api.get('/auth/me').then(({ data }) => {
      setUser(data.user)
      setHotel(data.hotel)
      localStorage.setItem('cl_user', JSON.stringify(data.user))
      if (data.hotel) localStorage.setItem('cl_hotel', JSON.stringify(data.hotel))
    }).catch(() => {})
  }, [])

  return { user, hotel, setUser, setHotel }
}
