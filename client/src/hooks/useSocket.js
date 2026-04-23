import { useEffect } from 'react'
import socket from '../socket'

export default function useSocket(setup) {
  useEffect(() => {
    if (!socket.connected) socket.connect()
    const cleanup = setup?.(socket)
    return () => {
      cleanup?.()
      socket.removeAllListeners()
      socket.disconnect()
    }
  }, [setup])
}
