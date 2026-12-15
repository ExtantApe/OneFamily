/** K136: the use policy and the first-launch choices say the same thing, and the license is plain GPL 3.0 (owner, 2026-12-14). Read-only checks on the repo's own files. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { USE_KINDS, USE_POLICY_VERSION } from '../host/protocol'

const read = (p: string) => readFileSync(fileURLToPath(new URL(`../../../${p}`, import.meta.url)), 'utf8')

describe('the use policy', () => {
  const policy = read('USE-POLICY.md')
  const license = read('LICENSE')
  const screen = read('apps/desktop/src/screens/FirstLaunch.tsx')

  it('is marked as a request, not a license term, in the policy and the recorded version', () => {
    expect(policy).toMatch(/Status: request/)
    expect(policy).toMatch(/not a license term/)
    expect(USE_POLICY_VERSION).toMatch(/^request /)
  })

  it('keeps the license plain GPL 3.0, with no use restriction added to it', () => {
    expect(license).toContain('GNU GENERAL PUBLIC LICENSE')
    expect(license).toContain('Version 3, 29 June 2007')
    expect(license).not.toMatch(/Required Notice|law enforcement/i)
  })

  it('offers on first launch exactly the kinds of use the policy allows, and never law enforcement', () => {
    const offered = screen.split("value: '").slice(1).map((part) => part.split("'")[0]!)
    expect(offered.sort()).toEqual([...USE_KINDS].sort())
    expect(offered.join(' ')).not.toMatch(/law|police|suspect/)
    const allowed = policy.split('## What we ask you not to do')[0]!
    expect(allowed).toMatch(/Personal family research/)
    expect(allowed).toMatch(/someone else/)
    expect(allowed).toMatch(/sanctioned lab/)
    expect(allowed).toMatch(/Wildlife agencies/)
  })

  it('says outright that the app can’t police use, so the screen promises nothing more', () => {
    expect(policy).toMatch(/can.t police its own use/)
    expect(screen).toMatch(/doesn’t watch how/)
  })
})
