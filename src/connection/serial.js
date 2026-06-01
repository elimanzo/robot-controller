export async function connectSerial() {
  const port = await navigator.serial.requestPort()
  await port.open({ baudRate: 57600 })
  const writer = port.writable.getWriter()

  return {
    type: 'serial',
    writer,
    async disconnect() {
      try {
        writer.releaseLock()
      } catch {
        /* ignore */
      }
      try {
        await port.close()
      } catch {
        /* ignore */
      }
    },
  }
}
