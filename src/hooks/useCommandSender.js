import { useRef, useCallback } from 'react'
import { buildCommand } from '../connection'

const SEND_INTERVAL_MS = 33 // ~30hz

export function useCommandSender(getConnection) {
  const intervalRef = useRef(null)

  const sendOnce = useCallback(
    (x, y) => {
      const conn = getConnection()
      if (!conn) return
      conn.write(buildCommand(x, y)).catch(console.error)
    },
    [getConnection]
  )

  const startSending = useCallback(
    (getXY) => {
      if (intervalRef.current) return
      const send = () => {
        const { x, y } = getXY()
        const conn = getConnection()
        if (conn) conn.write(buildCommand(x, y)).catch(console.error)
      }
      send() // fire immediately, no 100ms wait
      intervalRef.current = setInterval(send, SEND_INTERVAL_MS)
    },
    [getConnection]
  )

  const stopSending = useCallback(
    (x = 90, y = 90) => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      const conn = getConnection()
      if (conn) conn.write(buildCommand(x, y)).catch(console.error)
    },
    [getConnection]
  )

  return { sendOnce, startSending, stopSending }
}
