export async function connectSerial() {
  const port = await navigator.serial.requestPort()
  await port.open({ baudRate: 57600 })

  const encoder = new TextEncoderStream()
  encoder.readable.pipeTo(port.writable)

  return {
    type: 'serial',
    writer: encoder.writable.getWriter(),
    async disconnect() {
      await port.close()
    },
  }
}
