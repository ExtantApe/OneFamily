/**
 * The app end of the link from the native host. Chrome starts the native host (native-main.ts) for the
 * extension; it passes messages to the running app over a Unix socket in the app's own folder, readable by
 * this user only. On Windows it is a named pipe, whose default permissions let other accounts
 * connect read-only but not write, and nothing is sent until the extension's hello is accepted (a Windows security
 * review is still to do; see docs/windows.md). There's no network port, localhost included.
 */
import { chmodSync, existsSync, mkdirSync, unlinkSync } from 'node:fs'
import { createServer, type Server, type Socket } from 'node:net'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import type { ExtensionBridge } from './bridge'

/** A Unix socket in the state folder, or on Windows a named pipe named from a hash of that folder. */
export const socketPath = (stateDir: string, platform: string = process.platform) =>
  platform === 'win32'
    ? `\\\\.\\pipe\\onceremoved-${createHash('sha256').update(stateDir.toLowerCase()).digest('hex').slice(0, 16)}`
    : join(stateDir, 'extension.sock')

const isPipe = (path: string) => path.startsWith('\\\\.\\pipe\\')

export function listenForExtension(path: string, bridge: Pick<ExtensionBridge, 'connect'>): Promise<Server> {
  if (!isPipe(path)) {
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
    if (existsSync(path)) unlinkSync(path)
  }
  let active: Socket | null = null
  const server = createServer((sock) => {
    // One extension connection at a time; a newer one replaces the older.
    active?.destroy()
    active = sock
    const lines = createInterface({ input: sock, crlfDelay: Infinity })
    let conn: ReturnType<ExtensionBridge['connect']> | null = null
    let queue = Promise.resolve()
    lines.on('line', (line) => {
      queue = queue.then(async () => {
        let msg: unknown
        try {
          msg = JSON.parse(line)
        } catch {
          sock.destroy()
          return
        }
        if (!conn) {
          const origin = (msg as { hello?: { origin?: unknown } })?.hello?.origin
          try {
            conn = bridge.connect(String(origin), (m) => sock.writable && sock.write(JSON.stringify(m) + '\n'))
            sock.write(JSON.stringify({ accepted: true }) + '\n')
          } catch (e) {
            sock.end(JSON.stringify({ refused: (e as Error).message }) + '\n')
          }
          return
        }
        await conn.receive(msg)
      })
    })
    sock.on('close', () => {
      conn?.close()
      if (active === sock) active = null
    })
    sock.on('error', () => sock.destroy())
  })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(path, () => {
      if (!isPipe(path)) chmodSync(path, 0o600)
      resolve(server)
    })
  })
}
