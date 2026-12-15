# Releasing

Nothing is released yet. The release goes through `.github/workflows/release.yml`:

- update every version file (`apps/desktop/package.json`, `apps/desktop/src-tauri/tauri.conf.json`, `apps/desktop/src-tauri/Cargo.toml`) and `CHANGELOG.md` first
- tag `desktop-vx.y.z` and push the tag. The workflow checks the tag against the version files, then builds a `.dmg` on Apple silicon, a `.dmg` on Intel, and an NSIS installer `.exe` on Windows, and checks that each carries `LICENSE`, `NOTICE` and Node's license
- it attaches the installers, plus `LICENSE` and `NOTICE`, to a **draft** GitHub Release. It never publishes. The owner reads the draft and publishes it by hand
- to try the builds without a tag, run the workflow by hand ("Run workflow"). It uploads the installers as workflow artifacts and makes no Release

Both builds are unsigned for now. The packages stay at 0.x and aren't published to npm.

Release notes will give the ways past each warning:

**Mac** (the app isn't notarized):
- **System Settings:** try to open the app once, then go to System Settings > Privacy & Security, click **Open Anyway**, and click **Open** when the warning comes back. Apple says to do this only for an app you trust.
- **Terminal:** `xattr -dr com.apple.quarantine "/Applications/Once Removed.app"`

**Windows** (the installer isn't signed): SmartScreen shows "Windows protected your PC". Click **More info**, then **Run anyway**. Microsoft says to do this only for an app you trust.
