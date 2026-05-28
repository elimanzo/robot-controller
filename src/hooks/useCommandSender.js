import { useRef, useCallback } from 'react'
import { buildCommand } from '../connection'

const SEND_INTERVAL_MS = 100 // ~10hz

export function useCommandSender(getConnection) {
  const intervalRef = useRef(null)
  const lastCmd = useRef(null)

  const sendOnce = useCallback(
    (x, y) => {
      const conn = getConnection()
      if (!conn) return
      const cmd = buildCommand(x, y)
      conn.write(cmd).catch(console.error)
    },
    [getConnection]
  )

  const startSending = useCallback(
    (getXY) => {
      if (intervalRef.current) return
      intervalRef.current = setInterval(() => {
        const { x, y } = getXY()
        const cmd = buildCommand(x, y)
        if (cmd === lastCmd.current) return
        lastCmd.current = cmd
        const conn = getConnection()
        if (conn) conn.write(cmd).catch(console.error)
      }, SEND_INTERVAL_MS)
    },
    [getConnection]
  )

  const stopSending = useCallback(
    (x = 90, y = 90) => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      lastCmd.current = null
      // send stop
      const conn = getConnection()
      if (conn) conn.write(buildCommand(x, y)).catch(console.error)
    },
    [getConnection]
  )

  return { sendOnce, startSending, stopSending }
}
