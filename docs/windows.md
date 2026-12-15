# Windows

Once Removed builds for Windows as well as Mac. Status on 2026-12-15: **written, not yet built or run on Windows.** Everything below is what the code now does; the first real build is the release workflow's dry run, and the first real test is the by-hand test (`docs/by-hand-test.md`) on a Windows PC.

## What was added

- **Installer.** Tauri's NSIS target (`apps/desktop/src-tauri/tauri.conf.json`), per-user install, no administrator password. Unsigned for now.
- **Node.** `apps/desktop/scripts/fetch-node.mjs` now pins the Windows builds (x64 and arm64) by SHA-256 as well as the two Mac builds, keeps `node.exe` and Node's `LICENSE`, and `app:build` on Windows bundles `node.exe` the way the Mac build bundles `node`. The Rust side (`src-tauri/src/lib.rs`) looks for `node.exe` next to the app, and starts it without a console window.
- **Where files go.** `%APPDATA%\OnceRemoved` on Windows, `~/Library/Application Support/OnceRemoved` on Mac. The app and the Node host agree on it (`host/state.ts`).
- **The Chrome extension's link.** On a Mac the native host talks to the app over a Unix socket. On Windows it is a named pipe (`host/extension/socket.ts`).
- **The extension's installer.** `host/extension/install.ts` on Windows writes a `.cmd` launcher and the Chrome manifest into `%APPDATA%\OnceRemoved\native-host`, and sets one registry value under `HKEY_CURRENT_USER\Software\Google\Chrome\NativeMessagingHosts` that points Chrome at the manifest (`reg add`, no administrator). `--dry-run` prints all of it first.
- **Release.** `.github/workflows/release.yml` builds the Mac and Windows installers from a tag into a draft Release. LICENSE and NOTICE are in every build (`licenses/` folder inside the app, and beside the installers on the Release).

## Known gaps

- **No key store.** The Mac app keeps backup keys in the Keychain. Windows has none yet (Credential Manager would be the match), so backups to cloud-synced folders are refused there, with the same plain message the app already gives.
- **Named-pipe permissions.** A Windows named pipe's default permissions are broader than the Mac socket's (`chmod 600`). Other accounts can connect read-only but not write, and nothing is sent until the extension's hello is accepted. This needs a proper review before a release.
- **Tests run on Linux.** The unit tests cover the Windows plans and paths as strings; nothing has run on Windows itself. The installer, the sidecar start, the registry value and the pipe are untested.
- **Signing.** Windows SmartScreen will warn. A certificate is the owner's call.
- **Windows on Arm.** The Node build is pinned, but the workflow builds x64 only.
- **Brand.** Placeholder icons and marks (`brand/README.md`).
