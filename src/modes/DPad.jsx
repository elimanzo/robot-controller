import { useEffect, useCallback, useRef } from 'react'
import { useCommandSender } from '../hooks/useCommandSender'

// [x, y] — x = servo on pin 9, y = servo on pin 10
const DIR = {
  up: [180, 0],
  down: [0, 180],
  left: [0, 0],
  right: [180, 180],
}

const KEY_MAP = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
}

export function DPad({ getConnection }) {
  const { startSending, stopSending } = useCommandSender(getConnection)
  const xyRef = useRef([90, 90])

  const press = useCallback(
    (dir) => {
      xyRef.current = DIR[dir]
      startSending(() => ({ x: xyRef.current[0], y: xyRef.current[1] }))
    },
    [startSending]
  )

  const release = useCallback(() => stopSending(90, 90), [stopSending])

  useEffect(() => {
    const down = (e) => {
      if (KEY_MAP[e.key] && !e.repeat) press(KEY_MAP[e.key])
    }
    const up = (e) => {
      if (KEY_MAP[e.key]) release()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [press, release])

  const btn = (dir, label) => (
    <button
      key={dir}
      onPointerDown={() => press(dir)}
      onPointerUp={release}
      onPointerLeave={release}
      className="flex items-center justify-center bg-gray-700 active:bg-blue-600 rounded-xl select-none touch-none text-xl font-bold text-white"
    >
      {label}
    </button>
  )

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: 'repeat(3, 80px)', gridTemplateRows: 'repeat(3, 80px)' }}
      >
        <div />
        {btn('up', '↑')}
        <div />

        {btn('left', '←')}
        <button
          onPointerDown={release}
          className="flex items-center justify-center bg-yellow-500 active:bg-yellow-300 rounded-xl select-none touch-none text-2xl"
        >
          📯
        </button>
        {btn('right', '→')}

        <div />
        {btn('down', '↓')}
        <div />
      </div>
      <p className="text-xs text-gray-500">Arrow keys work on desktop. Hold to move.</p>
    </div>
  )
}
