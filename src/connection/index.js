import { connectSerial } from './serial'
import { connectBluetooth } from './bluetooth'

// Returns a unified { write(str), disconnect() } interface regardless of transport.
export async function createConnection({ transport, board, onDisconnect }) {
  if (transport === 'serial') {
    const conn = await connectSerial()
    return {
      write: (data) => conn.writer.write(data),
      disconnect: conn.disconnect,
    }
  }

  if (transport === 'bluetooth') {
    const conn = await connectBluetooth(board, onDisconnect ?? (() => {}))
    return {
      write: conn.write,
      disconnect: conn.disconnect,
    }
  }

  throw new Error(`Unknown transport: ${transport}`)
}

export function buildCommand(x, y) {
  return new Uint8Array([Math.round(x), Math.round(y)])
}
