export async function connectSerial() {
  const port = await navigator.serial.requestPort()
  await port.open({ baudRate: 57600 })

  const encoder = new TextEncoderStream()
  const pipePromise = encoder.readable.pipeTo(port.writable)
  const writer = encoder.writable.getWriter()

  return {
    type: 'serial',
    writer,
    async disconnect() {
      try {
        await writer.close()
      } catch {
        // ignore if already closed
      }
      try {
        await pipePromise
      } catch {
        // pipe aborts on close, that's expected
      }
      await port.close()
    },
  }
}
