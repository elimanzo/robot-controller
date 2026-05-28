import { useEffect, useCallback } from 'react'
import { useCommandSender } from '../hooks/useCommandSender'

// [x, y] values for each direction
const DIR = {
  up: [90, 0],
  down: [90, 180],
  left: [0, 90],
  right: [180, 90],
  upleft: [0, 0],
  upright: [180, 0],
  downleft: [0, 180],
  downright: [180, 180],
  stop: [90, 90],
}

const KEY_MAP = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
}

export function DPad({ getConnection }) {
  const { sendOnce } = useCommandSender(getConnection)

  const send = useCallback(
    (dir) => {
      const [x, y] = DIR[dir]
      sendOnce(x, y)
    },
    [sendOnce]
  )

  useEffect(() => {
    const down = (e) => {
      if (KEY_MAP[e.key]) send(KEY_MAP[e.key])
    }
    const up = (e) => {
      if (KEY_MAP[e.key]) send('stop')
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [send])

  const btn = (dir, label, className = '') => (
    <button
      key={dir}
      onPointerDown={() => send(dir)}
      onPointerUp={() => send('stop')}
      onPointerLeave={() => send('stop')}
      className={`flex items-center justify-center bg-gray-700 active:bg-blue-600 rounded-xl select-none touch-none text-xl font-bold text-white ${className}`}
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
        {btn('upleft', '↖')}
        {btn('up', '↑')}
        {btn('upright', '↗')}
        {btn('left', '←')}

        {/* Horn */}
        <button
          onPointerDown={() => sendOnce(90, 90)}
          className="flex items-center justify-center bg-yellow-500 active:bg-yellow-300 rounded-xl select-none touch-none text-2xl"
        >
          📯
        </button>

        {btn('right', '→')}
        {btn('downleft', '↙')}
        {btn('down', '↓')}
        {btn('downright', '↘')}
      </div>
      <p className="text-xs text-gray-500">Arrow keys work on desktop. Hold to move.</p>
    </div>
  )
}
