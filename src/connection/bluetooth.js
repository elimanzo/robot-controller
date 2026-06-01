// SPP-style UUID used by HC-05/HC-06 modules
const UNO_SERVICE = '0000ffe0-0000-1000-8000-00805f9b34fb'
const UNO_CHAR = '0000ffe1-0000-1000-8000-00805f9b34fb'

// micro:bit / Calliope UART service
const MICROBIT_SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e'
const MICROBIT_TX_CHAR = '6e400002-b5a3-f393-e0a9-e50e24dcca9e'

const BOARD_CONFIG = {
  uno: { service: UNO_SERVICE, char: UNO_CHAR },
  microbit: { service: MICROBIT_SERVICE, char: MICROBIT_TX_CHAR },
  calliope: { service: MICROBIT_SERVICE, char: MICROBIT_TX_CHAR },
}

export async function connectBluetooth(board, onDisconnect) {
  const config = BOARD_CONFIG[board]
  if (!config) throw new Error(`Unknown board: ${board}`)

  const device = await navigator.bluetooth.requestDevice({
    filters: [{ services: [config.service] }],
  })

  const server = await device.gatt.connect()
  const service = await server.getPrimaryService(config.service)
  const characteristic = await service.getCharacteristic(config.char)

  device.addEventListener('gattserverdisconnected', onDisconnect)

  return {
    type: 'bluetooth',
    async write(data) {
      if (!server.connected) return
      await characteristic.writeValueWithoutResponse(data)
    },
    async disconnect() {
      device.removeEventListener('gattserverdisconnected', onDisconnect)
      device.gatt.disconnect()
    },
  }
}
