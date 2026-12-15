# Brand

Once Removed has its own brand, separate from any other product. Everything here is a placeholder until the Brand project supplies the real thing.

What Brand needs to supply:

- The app mark: light, dark and small SVGs (replace `marks/mark-dark.svg` and `marks/mark-small.svg`; the app reads them through the `@brand` alias in `apps/desktop/aliases.ts`).
- App icons: a 1024 px master, and the Mac `.icns` and Windows `.ico` built from it (`apps/desktop/src-tauri/icons/`). The current PNG and `.icns` are placeholders, and there is no `.ico` yet.
- The palette and type. The CSS variables (prefix `--of-`) in `apps/desktop/src/app.css` hold stand-in colors.
- Installer art (optional): DMG background, Windows installer banner.
