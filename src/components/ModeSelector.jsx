const MODES = [
  { value: 'dpad', label: 'D-Pad' },
  { value: 'analog', label: 'Analog' },
  { value: 'accelerometer', label: 'Tilt' },
]

const isMobile = /mobi|android/i.test(navigator.userAgent)

export function ModeSelector({ mode, onChange }) {
  return (
    <div className="flex gap-2">
      {MODES.filter((m) => m.value !== 'accelerometer' || isMobile).map((m) => (
        <button
          key={m.value}
          onClick={() => onChange(m.value)}
          className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
            mode === m.value
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}
