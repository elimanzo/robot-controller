import { useRef, useCallback, useEffect } from 'react'
import { useCommandSender } from '../hooks/useCommandSender'

const RADIUS = 100 // container radius px
const KNOB_R = 36 // knob radius px
const MAX_DIST = RADIUS - KNOB_R

export function AnalogStick({ getConnection }) {
  const knobRef = useRef(null)
  const posRef = useRef({ x: 0, y: 0 }) // normalized -1..1
  const activeRef = useRef(false)
  const { startSending, stopSending } = useCommandSender(getConnection)

  const toServos = useCallback(
    ({ x, y }) => ({
      x: Math.round(90 + x * 90),
      y: Math.round(90 - y * 90), // invert Y so up = forward
    }),
    []
  )

  const updateKnob = useCallback((dx, dy) => {
    const dist = Math.sqrt(dx * dx + dy * dy)
    const clamped = dist > MAX_DIST ? MAX_DIST / dist : 1
    const nx = dx * clamped
    const ny = dy * clamped
    posRef.current = { x: nx / MAX_DIST, y: ny / MAX_DIST }
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${nx}px, ${ny}px)`
    }
  }, [])

  const onPointerDown = useCallback(
    (e) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      activeRef.current = true
      startSending(() => toServos(posRef.current))
    },
    [startSending, toServos]
  )

  const onPointerMove = useCallback(
    (e) => {
      if (!activeRef.current) return
      const rect = e.currentTarget.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      updateKnob(e.clientX - cx, e.clientY - cy)
    },
    [updateKnob]
  )

  const onPointerUp = useCallback(() => {
    activeRef.current = false
    posRef.current = { x: 0, y: 0 }
    if (knobRef.current) knobRef.current.style.transform = 'translate(0px, 0px)'
    stopSending(90, 90)
  }, [stopSending])

  useEffect(() => () => stopSending(90, 90), [stopSending])

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative rounded-full bg-gray-800 border-2 border-gray-600 touch-none select-none cursor-grab active:cursor-grabbing"
        style={{ width: RADIUS * 2, height: RADIUS * 2 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* center crosshair */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-px h-full bg-gray-700" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-px w-full bg-gray-700" />
        </div>

        {/* knob */}
        <div
          ref={knobRef}
          className="absolute bg-blue-500 rounded-full border-2 border-blue-300 pointer-events-none transition-none"
          style={{
            width: KNOB_R * 2,
            height: KNOB_R * 2,
            top: RADIUS - KNOB_R,
            left: RADIUS - KNOB_R,
          }}
        />
      </div>
      <p className="text-xs text-gray-500">Drag the knob to steer. Release to stop.</p>
    </div>
  )
}
