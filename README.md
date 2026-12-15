# Once Removed

DNA-first genetic genealogy for Mac and Windows. Once Removed groups your DNA matches before your family tree can bias them, then gives odds on each possible family tree. It runs on your own computer, with no servers and no account.

**Status:** early, and only tested on made-up families; nothing reads real data yet. Built so far:

- the design (`docs/architecture/`) and the use policy
- the terms register (`terms/`, read 2026-11-10), and the code that enforces it
- a simulator of made-up families with planted answers
- importers for Genealogy Assistant-style match lists you export yourself (allowed by the owner's reading of the terms, pending a legal review), and for raw DNA in five companies' layouts
- match grouping from the DNA alone (ADR 0006)
- kit-to-kit comparison, triangulation and segment painting, with an approximate map or the GRCh37 map the app downloads after a yes
- sibling phasing, half-kits and rebuilt relatives (made-up data only)
- the hypothesis engine with odds (ADR 0008)
- the library with checked, encrypted backups
- one universal ID per person, and proposed cross-service links
- Once Removed for Mac and Windows, v0: runs on a made-up demo family. The Mac app has been built and opened locally; the Windows build is set up but hasn't been built or run yet. Neither is released. It carries its own copy of Node, so nothing extra needs installing (ADR 0007).
- the Chrome extension the app collects with (`apps/extension`, ADR 0009). It stores nothing, talks to the app only through Chrome's native messaging, and asks for your OK in the app. It only works with a local mock site: every DNA service's terms say no to automated page visits. It's been tested with Vitest against the mock site, and hasn't been loaded into Chrome yet.

293 tests pass locally. On 2026-11-15 the match importer and grouping reproduced a real finished family run (groups ARI 0.98, sides identical), outside the repo. The raw layouts haven't been checked against a real downloaded file. The register's verdicts are a careful reading of public pages, not legal advice, and a legal review is still to come.

## What it will do

- Collect your matches from the testing services you use, as far as each service's terms allow.
- Group them from the DNA alone, with your tree kept out until you choose to unblind.
- Check for misattributed parents and half relationships, and place small matches.
- Build possible family trees with odds, and track your working theories against the evidence.
- Keep everything as plain files in a folder you choose, with backups to two places by default.


## Who we ask to use it

See [USE-POLICY.md](USE-POLICY.md). It's for family research, your own or someone else's. We ask that law enforcement not use it, except through an appropriately sanctioned lab. That's a request, not a license term: the GPL lets anyone use the app for any purpose.

## Install

There is no release yet, so there's nothing to download. When there is, it'll be a `.dmg` for Mac and an installer `.exe` for Windows on the [Releases](https://github.com/ExtantApe/OnceRemoved/releases) page. Neither is signed yet, so both systems will warn you the first time. Every download carries `LICENSE` and `NOTICE`.

### Mac

The app isn't notarized, so macOS will warn you. Apple says to go past the warning only for an app you trust. There are two ways:

- **System Settings:** try to open the app once, then go to System Settings > Privacy & Security, scroll down, click **Open Anyway**, and click **Open** when the warning comes back.
- **Terminal:** `xattr -dr com.apple.quarantine "/Applications/Once Removed.app"`

Neither changes Gatekeeper for any other app.

### Windows

The installer isn't signed, so Windows SmartScreen will say it "protected your PC". Windows says to go past the warning only for an app you trust: click **More info**, then **Run anyway**. The installer works for your account only and asks for no administrator password. The app keeps its settings in `%APPDATA%\OnceRemoved`. Not yet on Windows: a key store for encrypted backups to cloud-synced folders (those backups are refused, and the app says so). See `docs/windows.md`.

## Build

```bash
pnpm install
pnpm test
```

A pnpm workspace: Node 22 or later, TypeScript, Vitest.

## Commands

```bash
# The desktop app in development, on a Mac or Windows PC (needs Rust; the first run downloads the app's own Node from nodejs.org and checks it)
pnpm --filter onceremoved-desktop app:dev

# The same screens in a browser, without the desktop shell
pnpm --filter onceremoved-desktop dev

# The Chrome extension, built into apps/extension/dist (load it unpacked from chrome://extensions)
pnpm --filter onceremoved-extension build

# The made-up genealogy site the extension is tested against, on 127.0.0.1:8787
pnpm --filter onceremoved-extension mock-site

# Chrome's native messaging host for a developer build you've trusted in the app. Writes two files (and on
# Windows one per-user registry value); add --dry-run to see them first
pnpm --filter onceremoved-desktop build:host
node apps/desktop/host-dist/install-native-host.mjs --extension-id <id from chrome://extensions>

# A made-up family with planted answers, written as Genealogy Assistant-style CSVs plus truth.json
pnpm --filter @extantape/onceremoved-simulate simulate --seed 1 --out ../../fixtures/generated/planted-1
```

The simulator's limits: crossovers have no interference, matches below 8 cM and segments below 7 cM are dropped, and there's no Timber-style weighting. Weighted and unweighted cM are therefore equal, and segment lengths come from a rounded genetic map. Every name and ID is invented.

## License

Once Removed is open source under the [GNU General Public License, version 3 only](LICENSE) (SPDX: `GPL-3.0-only`). Copyright 2026 EXTANT APE. See [NOTICE](NOTICE) for the parts that come from elsewhere.

### What this means for you

- **People using it:** use it for anything, at home or at work, free.
- **If you change it for yourself:** go ahead. Changes you keep to yourself stay yours.
- **If you share or sell a copy, changed or not:** give everyone who gets it the full source code under GPL 3.0, and keep the copyright and license notices. That covers the desktop app and the Chrome extension alike.
- **If you build it into your own app and share that:** your whole app has to be GPL 3.0 too.
- **Businesses:** you can use it freely, but you can't ship a closed version.
- **The family tree views:** they come from OnePedigree, which is AGPL 3.0. GPL 3.0 allows the two together, and those parts keep their AGPL terms.
- **Law enforcement:** the license allows any use, but we ask you not to use it except through an appropriately sanctioned lab. See [USE-POLICY.md](USE-POLICY.md).
- **No warranty:** it comes as is.
