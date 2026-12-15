/**
 * Chrome's native messaging host manifest, and the files the install script writes. Writing them is left to
 * the person, who runs the install script themselves; nothing here writes outside a test folder on its own.
 */
import { posix, win32 } from 'node:path'
import { NATIVE_HOST_NAME, PUBLISHED_EXTENSION_ID } from './wire'

export type NativeHostManifest = { name: string; description: string; path: string; type: 'stdio'; allowed_origins: string[] }

const ID = /^[a-p]{32}$/

/** The manifest, listing only our extension's IDs. Refuses an empty list or anything that isn't an extension ID. */
export function nativeHostManifest(p: { path: string; extensionIds: readonly string[]; platform?: string }): NativeHostManifest {
  if (p.extensionIds.length === 0) throw new Error('List at least one extension ID: the published one, or a developer build trusted in the app.')
  for (const id of p.extensionIds) if (!ID.test(id)) throw new Error(`"${id}" isn’t a Chrome extension ID (32 letters, a to p).`)
  const absolute = p.platform === 'win32' ? win32.isAbsolute(p.path) && /^[A-Za-z]:\\/.test(p.path) : p.path.startsWith('/')
  if (!absolute) throw new Error('The host path must be absolute; Chrome requires it.')
  return {
    name: NATIVE_HOST_NAME,
    description: 'Once Removed: lets the Once Removed extension talk to the Once Removed app on this computer.',
    path: p.path,
    type: 'stdio',
    allowed_origins: [...new Set(p.extensionIds)].map((id) => `chrome-extension://${id}/`),
  }
}

/** The template committed in native-host/, with placeholders the install script fills in. */
export function manifestTemplate(): string {
  const m = { ...nativeHostManifest({ path: '/__HOST_PATH__', extensionIds: ['a'.repeat(32)] }), path: '__HOST_PATH__', allowed_origins: ['chrome-extension://__EXTENSION_ID__/'] }
  return JSON.stringify(m, null, 2) + '\n'
}

export type InstallFile = { path: string; content: string; mode: number }
/** On Windows, Chrome finds the manifest through a registry value, not a fixed folder. */
export type RegistryEntry = { key: string; value: string }
export type InstallPlan = { files: InstallFile[]; registry: RegistryEntry[] }

const quoteSh = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`
const quoteCmd = (s: string) => `"${s.replace(/"/g, '')}"`

/**
 * What the install script writes: a small launcher that starts the host with Node, and Chrome's manifest.
 * On a Mac the launcher is a shell script and the manifest goes in Chrome's per-user NativeMessagingHosts folder.
 * On Windows the launcher is a .cmd file, the manifest sits beside it in %APPDATA%\OnceRemoved\native-host, and a
 * registry value under HKEY_CURRENT_USER (no administrator needed) points Chrome at the manifest.
 * `home` is the home folder on a Mac; `appData` is %APPDATA% on Windows.
 */
export function installPlan(p: { home: string; node: string; hostScript: string; developerIds: readonly string[]; platform?: string; appData?: string }): InstallPlan {
  const ids = [...(PUBLISHED_EXTENSION_ID ? [PUBLISHED_EXTENSION_ID] : []), ...p.developerIds]
  if (p.platform === 'win32') {
    const dir = win32.join(p.appData ?? win32.join(p.home, 'AppData', 'Roaming'), 'OnceRemoved', 'native-host')
    const launcher = win32.join(dir, 'onceremoved-native-host.cmd')
    const manifest = win32.join(dir, `${NATIVE_HOST_NAME}.json`)
    return {
      files: [
        { path: launcher, content: `@echo off\r\nrem Started by Chrome for the Once Removed extension. Written by Once Removed's install script.\r\n${quoteCmd(p.node)} ${quoteCmd(p.hostScript)} %*\r\n`, mode: 0o644 },
        { path: manifest, content: JSON.stringify(nativeHostManifest({ path: launcher, extensionIds: ids, platform: 'win32' }), null, 2) + '\n', mode: 0o644 },
      ],
      registry: [{ key: `HKCU\\Software\\Google\\Chrome\\NativeMessagingHosts\\${NATIVE_HOST_NAME}`, value: manifest }],
    }
  }
  const launcher = posix.join(p.home, 'Library', 'Application Support', 'OnceRemoved', 'native-host', 'onceremoved-native-host')
  return {
    files: [
      {
        path: launcher,
        content: `#!/bin/sh\n# Started by Chrome for the Once Removed extension. Written by Once Removed's install script.\nexec ${quoteSh(p.node)} ${quoteSh(p.hostScript)} "$@"\n`,
        mode: 0o755,
      },
      {
        path: posix.join(p.home, 'Library', 'Application Support', 'Google', 'Chrome', 'NativeMessagingHosts', `${NATIVE_HOST_NAME}.json`),
        content: JSON.stringify(nativeHostManifest({ path: launcher, extensionIds: ids }), null, 2) + '\n',
        mode: 0o644,
      },
    ],
    registry: [],
  }
}
