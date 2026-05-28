import { connectSerial } from './serial'
import { connectBluetooth } from './bluetooth'

// Returns a unified { write(str), disconnect() } interface regardless of transport.
export async function createConnection({ transport, board }) {
  if (transport === 'serial') {
    const conn = await connectSerial()
    return {
      write: (text) => conn.writer.write(text),
      disconnect: conn.disconnect,
    }
  }

  if (transport === 'bluetooth') {
    const conn = await connectBluetooth(board)
    return {
      write: conn.write,
      disconnect: conn.disconnect,
    }
  }

  throw new Error(`Unknown transport: ${transport}`)
}

export function buildCommand(x, y) {
  const fx = String(Math.round(x)).padStart(3, '0')
  const fy = String(Math.round(y)).padStart(3, '0')
  return `X:${fx},Y:${fy}\n`
}
