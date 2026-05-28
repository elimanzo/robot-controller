import { useState } from 'react'
import { useConnection } from './hooks/useConnection'
import { ConnectButton } from './components/ConnectButton'
import { StatusIndicator } from './components/StatusIndicator'
import { ModeSelector } from './components/ModeSelector'
import { DPad } from './modes/DPad'
import { AnalogStick } from './modes/AnalogStick'
import { Accelerometer } from './modes/Accelerometer'

const MODES = { dpad: DPad, analog: AnalogStick, accelerometer: Accelerometer }

export default function App() {
  const { status, connect, disconnect, getConnection } = useConnection()
  const [mode, setMode] = useState('dpad')

  const ControlMode = MODES[mode]
  const connected = status === 'connected'

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-800 bg-gray-900">
        <h1 className="text-lg font-bold tracking-tight">Robot Controller</h1>
        <div className="flex items-center gap-4 flex-wrap">
          <StatusIndicator status={status} />
          <ConnectButton status={status} onConnect={connect} onDisconnect={disconnect} />
        </div>
      </header>

      {/* Mode selector */}
      <div className="flex justify-center px-4 py-3 border-b border-gray-800">
        <ModeSelector mode={mode} onChange={setMode} />
      </div>

      {/* Controls */}
      <main className="flex-1 flex items-center justify-center p-6">
        {connected ? (
          <ControlMode getConnection={getConnection} />
        ) : (
          <div className="text-center text-gray-500">
            <p className="text-4xl mb-4">🤖</p>
            <p>Connect to your robot to start controlling.</p>
          </div>
        )}
      </main>
    </div>
  )
}
