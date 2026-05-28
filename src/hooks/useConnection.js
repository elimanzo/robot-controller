import { useState, useCallback, useRef } from 'react'
import { createConnection } from '../connection'

export function useConnection() {
  const [status, setStatus] = useState('disconnected') // disconnected | connecting | connected | error
  const connRef = useRef(null)

  const connect = useCallback(async ({ transport, board }) => {
    setStatus('connecting')
    try {
      const conn = await createConnection({ transport, board })
      connRef.current = conn
      setStatus('connected')
    } catch (err) {
      console.error('Connection failed:', err)
      setStatus('error')
    }
  }, [])

  const disconnect = useCallback(async () => {
    if (connRef.current) {
      await connRef.current.disconnect()
      connRef.current = null
    }
    setStatus('disconnected')
  }, [])

  const getConnection = useCallback(() => connRef.current, [])

  return { status, connect, disconnect, getConnection }
}
