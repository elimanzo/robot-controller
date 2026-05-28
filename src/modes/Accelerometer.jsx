import { useEffect, useRef, useState, useCallback } from 'react'
import { useCommandSender } from '../hooks/useCommandSender'

const DEAD_ZONE = 10 // degrees — below this, stop
const ACTIVE_ZONE = 20 // degrees — above this, full speed

function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t))
}

function tiltToServo(degrees) {
  if (Math.abs(degrees) < DEAD_ZONE) return 90
  const t = (Math.abs(degrees) - DEAD_ZONE) / (ACTIVE_ZONE - DEAD_ZONE)
  const magnitude = lerp(0, 90, t)
  return degrees > 0 ? 90 + magnitude : 90 - magnitude
}

export function Accelerometer({ getConnection }) {
  const [permitted, setPermitted] = useState(() => {
    // Android doesn't need permission
    return typeof DeviceOrientationEvent.requestPermission !== 'function'
  })
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const tiltRef = useRef({ x: 0, y: 0 })
  const { startSending, stopSending } = useCommandSender(getConnection)

  const requestPermission = useCallback(async () => {
    try {
      const result = await DeviceOrientationEvent.requestPermission()
      if (result === 'granted') setPermitted(true)
    } catch (e) {
      console.error('Accelerometer permission denied', e)
    }
  }, [])

  useEffect(() => {
    if (!permitted) return

    const handler = (e) => {
      // gamma = left/right tilt (-90..90), beta = front/back tilt (-180..180)
      const x = Math.round(tiltToServo(e.gamma ?? 0))
      const y = Math.round(tiltToServo(e.beta ?? 0))
      tiltRef.current = { x, y }
      setTilt({ x: e.gamma ?? 0, y: e.beta ?? 0 })
    }

    window.addEventListener('deviceorientation', handler)
    startSending(() => tiltRef.current)

    return () => {
      window.removeEventListener('deviceorientation', handler)
      stopSending(90, 90)
    }
  }, [permitted, startSending, stopSending])

  if (!permitted) {
    return (
      <div className="flex flex-col items-center gap-4 text-center px-4">
        <p className="text-gray-300">iOS requires permission to access motion sensors.</p>
        <button
          onClick={requestPermission}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium"
        >
          Allow Motion Access
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="relative w-48 h-48 rounded-full border-2 border-gray-600 bg-gray-800 flex items-center justify-center">
        <div
          className="w-6 h-6 rounded-full bg-blue-500 absolute transition-transform duration-75"
          style={{
            transform: `translate(${Math.max(-60, Math.min(60, tilt.x))}px, ${Math.max(-60, Math.min(60, tilt.y))}px)`,
          }}
        />
      </div>
      <p className="text-xs text-gray-500">Tilt your phone to steer. Keep flat to stop.</p>
      <p className="text-xs text-gray-600">
        X: {Math.round(tilt.x)}° / Y: {Math.round(tilt.y)}°
      </p>
    </div>
  )
}
