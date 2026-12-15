import { fileURLToPath } from 'node:url'

/** The sibling packages, read from source in dev and tests, so nothing needs building first. */
const src = (pkg: string) => fileURLToPath(new URL(`../../packages/${pkg}/src/index.ts`, import.meta.url))
export const packageAliases = {
  /** The brand folder (placeholder marks until the Brand project supplies Once Removed's own). */
  '@brand': fileURLToPath(new URL('../../brand', import.meta.url)),
  '@extantape/onceremoved-core': src('core'),
  '@extantape/onceremoved-connectors': src('connectors'),
  '@extantape/onceremoved-library': src('library'),
  '@extantape/onceremoved-simulate': src('simulate'),
  '@extantape/onceremoved-analysis': src('analysis'),
}
