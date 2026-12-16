import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cssPath = join(pkgRoot, 'scripts', 'theme-template.css');
const pkgPath = join(pkgRoot, 'package.json');

const css = readFileSync(cssPath, 'utf8');

function flagsFrom(anchor, from = 0) {
  const start = css.indexOf(anchor, from);
  if (start < 0) throw new Error('theme-template.css: anchor not found: ' + anchor);

  const open = css.lastIndexOf('{', start);
  const close = css.indexOf('}', open);
  const body = css.slice(open + 1, close);
  const flags = {};
  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim();
    const match = line.match(/^--pds-([a-z-]+):\s*(.+?);/);
    if (match) flags['--pds-' + match[1]] = match[2];
  }
  return flags;
}

const desktopAnchor = '--pds-touch-min: auto';
const mediaAnchor = '@media (max-width:';
const deviceAnchor = '--pds-touch-min: var(--touch-min);';

const desktop = flagsFrom(desktopAnchor);
const mediaStart = css.indexOf(mediaAnchor);
const mobile = flagsFrom(deviceAnchor, mediaStart);
const device = flagsFrom(deviceAnchor, css.indexOf('[data-slot="device-content"]'));

const breakpointMatch = css.match(/@media \(max-width:\s*([^)]+?)\)/);
if (!breakpointMatch) throw new Error('no @media max-width block found');
const breakpoint = breakpointMatch[1].trim();

const version = JSON.parse(readFileSync(pkgPath, 'utf8')).version;

const names = Array.from(new Set([...Object.keys(desktop), ...Object.keys(mobile)]));
const manifest = {
  $schema: 'pds mobile layer manifest v1',
  generatedBy: 'scripts/write-mobile-manifest.mjs',
  version,
  breakpoint,
  note: 'The mobile form flips in three scopes: :root, the breakpoint media query, and [data-slot="device-content"]; a Device screen reads the mobile form even on a desktop page. The flags are the --pds-* slice of the twelve-property mobile layer: the twelfth property, --canvas-columns, is declared unprefixed as a layout var rather than a --pds- role, so it is not listed in flags; docs/MOBILE_LAYER.md tables all twelve.',
  flags: names.map((name) => ({
    name,
    desktop: desktop[name],
    mobile: mobile[name],
    sameInDevice: device[name] === mobile[name],
  })),
  layers: { desktop, mobile },
};

const outPath = join(pkgRoot, 'dist', 'components', 'mobile.json');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(
  'wrote dist/components/mobile.json (' +
    manifest.flags.length +
    ' flags, breakpoint ' +
    breakpoint +
    ')',
);
