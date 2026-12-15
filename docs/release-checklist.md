# Release checklist (K152)

Nothing has been released. This is the list to work through for the first release, and for later ones. The owner decides when to release. See also `RELEASING.md`.

## State on 2026-11-25

- **The release workflow exists, and has never run.** `.github/workflows/release.yml` builds the Mac `.dmg`s and the Windows installer from a `desktop-v*` tag into a draft Release. Run it once by hand (dry run) before the first tag. It doesn't sign yet: the shared certificate below still has to be wired in for the Mac build, and Windows stays unsigned until the owner decides on a certificate.
- **Version files** are all `0.0.0`: `apps/desktop/package.json`, `apps/desktop/src-tauri/Cargo.toml` and `apps/desktop/src-tauri/tauri.conf.json`.
- **Signing.** Not notarized, by decision. Theseus and Ariadne share one self-signed certificate that must not change. Once Removed uses the same one (owner, 2026-11-25). It matters for the Keychain item (K370): an item tied to the signed app only keeps working across updates if the signature stays stable.
- **App icon and brand.** `src-tauri/icons/` holds placeholder icons, and `brand/` holds placeholder marks. The Brand project supplies Once Removed's own (`brand/README.md` lists what). `icon.ico` for Windows is made from the same placeholder.

## Before tagging

1. All packages' tests and the app tests pass (`pnpm -r typecheck`, `pnpm -r test`).
2. Leak audit: `scripts/leak-check.sh` passes, and `scripts/leak-check-local.sh` passes on the owner's Mac (it reads private terms that live outside the repo). Check `git log --format='%ae'` shows only the noreply address.
3. The brand placeholders are replaced with Brand's marks and icons, or the release notes say they aren't.
4. The by-hand test (`docs/by-hand-test.md`) is done by the owner, and every failure is fixed or recorded.
5. Update every version file and `CHANGELOG.md` (move Unreleased under the version and date).
6. README status line says what was and wasn't tested, in the owner's words.
7. `docs/test-audit.md` has a dated entry for the release commit.
8. USE-POLICY.md and the license restriction (docs/license-restriction-draft.md) have had their legal review, or the release notes say they haven't.

## Tagging and notes

1. Tag `desktop-vx.y.z` and push. The release workflow builds the installers into a draft Release.
2. Release notes carry both ways past the macOS warning (wording in `RELEASING.md` and the README install section). Never suggest anything that turns off Gatekeeper for the whole Mac.
3. Check the draft Release has the two `.dmg`s, the Windows `.exe`, `LICENSE` and `NOTICE` only, with no build logs or source maps with paths in them. Then publish it by hand.

## After

1. Download the `.dmg` from the Release on a Mac that hasn't built the app, and the `.exe` on a Windows PC, and run section A of the by-hand test on each.
2. Record the release in docs/decisions.md and the ops store.
