import { useState } from 'react'

const BOARDS = [
  { value: 'uno', label: 'Arduino Uno' },
  { value: 'microbit', label: 'micro:bit' },
  { value: 'calliope', label: 'Calliope Mini' },
]

const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
const hasSerial = 'serial' in navigator
const hasBluetooth = 'bluetooth' in navigator

export function ConnectButton({ status, onConnect, onDisconnect }) {
  const [board, setBoard] = useState('uno')
  const [transport, setTransport] = useState('serial')

  const connected = status === 'connected'
  const busy = status === 'connecting'

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!connected && (
        <>
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value)}
            className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-white"
          >
            {BOARDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>

          <select
            value={transport}
            onChange={(e) => setTransport(e.target.value)}
            className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-white"
          >
            {hasSerial && <option value="serial">USB / Serial</option>}
            {hasBluetooth && <option value="bluetooth">Bluetooth</option>}
          </select>

          {isIOS && transport === 'bluetooth' && (
            <span className="text-xs text-yellow-400">Use Bluefy browser for Bluetooth on iOS</span>
          )}
        </>
      )}

      <button
        onClick={connected ? onDisconnect : () => onConnect({ transport, board })}
        disabled={busy}
        className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
          connected
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : busy
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
      >
        {connected ? 'Disconnect' : busy ? 'Connecting…' : 'Connect'}
      </button>
    </div>
  )
}
