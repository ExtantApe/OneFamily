#!/usr/bin/env node
// Puts the Node runtime the app ships with into src-tauri/binaries (ADR 0007, K338).
// Downloads the official build from nodejs.org, checks it against the SHA-256 pinned here, and keeps only the
// node program and Node's LICENSE. Skips the download when the right file is already there.
//
//   node scripts/fetch-node.mjs            this computer's platform and architecture
//   node scripts/fetch-node.mjs --all      every build pinned below (both Macs and Windows)
//
// To move to a newer Node: change VERSION and every hash, taken from https://nodejs.org/dist/<version>/SHASUMS256.txt
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const VERSION = 'v26.13.0'
// Keyed by `${process.platform}-${process.arch}`. `triple` is the name Tauri expects after `node-` in src-tauri/binaries.
export const BUILDS = {
  'darwin-arm64': { triple: 'aarch64-apple-darwin', file: 'darwin-arm64.tar.xz', inner: 'bin/node', ext: '', sha256: '6f5b3187d9df9fc007e881167905bc7d69ad26450ddc377c83d63256a2495b6e' },
  'darwin-x64': { triple: 'x86_64-apple-darwin', file: 'darwin-x64.tar.xz', inner: 'bin/node', ext: '', sha256: '8bd636bc981a92e1ab930c02340eece2076eb1aaf94d14e421cdeeddc1292298' },
  'win32-x64': { triple: 'x86_64-pc-windows-msvc', file: 'win-x64.zip', inner: 'node.exe', ext: '.exe', sha256: 'dcc60d59a0746999f99064a01c020445d54d84228c691cdbf25b49ac3b59150a' },
  'win32-arm64': { triple: 'aarch64-pc-windows-msvc', file: 'win-arm64.zip', inner: 'node.exe', ext: '.exe', sha256: 'a9427139595156ef484e1fb08957676e09d4232368dd1743a2a9f93f3d241b14' },
}

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src-tauri', 'binaries')
const sha = (buf) => createHash('sha256').update(buf).digest('hex')

async function fetchOne(key) {
  const { triple, file, inner, ext, sha256 } = BUILDS[key]
  const target = join(out, `node-${triple}${ext}`)
  const stamp = `${target}.stamp`
  if (existsSync(target) && existsSync(stamp) && readFileSync(stamp, 'utf8').trim() === `${VERSION} ${sha256}`) {
    console.log(`Node ${VERSION} for ${key} is already in place`)
    return
  }
  const name = `node-${VERSION}-${file.replace(/\.(tar\.xz|zip)$/, '')}`
  const archive = `node-${VERSION}-${file}`
  const url = `https://nodejs.org/dist/${VERSION}/${archive}`
  console.log(`Downloading ${url}`)
  const res = await fetch(url)
  if (!res.ok) throw new Error(`nodejs.org answered ${res.status} for ${url}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const got = sha(buf)
  if (got !== sha256) throw new Error(`Checksum mismatch for ${archive}: expected ${sha256}, got ${got}. Nothing was installed.`)
  const work = mkdtempSync(join(tmpdir(), 'onceremoved-node-'))
  try {
    const tarball = join(work, archive)
    writeFileSync(tarball, buf)
    // bsdtar (macOS, and tar.exe on Windows 10 and later) reads both .tar.xz and .zip.
    execFileSync('tar', ['-xf', tarball, '-C', work, `${name}/${inner}`, `${name}/LICENSE`])
    mkdirSync(out, { recursive: true })
    copyFileSync(join(work, name, inner), target)
    chmodSync(target, 0o755)
    copyFileSync(join(work, name, 'LICENSE'), join(out, 'node-LICENSE'))
    writeFileSync(stamp, `${VERSION} ${sha256}\n`)
    console.log(`Node ${VERSION} for ${key} checked and placed at ${target}`)
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const keys = process.argv.includes('--all') ? Object.keys(BUILDS) : [`${process.platform}-${process.arch}`]
  for (const k of keys) {
    if (!BUILDS[k]) throw new Error(`No Node build pinned for ${k}. Once Removed bundles Node for macOS and Windows only.`)
    await fetchOne(k)
  }
}
