#!/usr/bin/env node
/* Build the GitHub Pages site: docs/index.html = drill.html inside a full document.
   drill.html stays a fragment because the claude.ai Artifact host adds its own skeleton.
   Run after any change to drill.html:  node scripts/build-site.mjs */
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const body = await readFile(join(ROOT, 'drill.html'), 'utf8');
const page = '<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n'
  + '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">\n'
  + '<meta name="description" content="Quick Maths: a daily five-minute no-calculator drill for TMUA, A-level, Further Maths and STEP.">\n'
  // icons made by scripts/make-icons.mjs. Browsers that take SVG use icon.svg; Safari (tabs, bookmarks, pinned tabs) the PNGs
  + '<link rel="icon" href="icon.svg" type="image/svg+xml">\n'
  + '<link rel="icon" href="icon-32.png" type="image/png" sizes="32x32">\n'
  + '<link rel="icon" href="icon-192.png" type="image/png" sizes="192x192">\n'
  + '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
  + '<meta name="apple-mobile-web-app-title" content="Quick Maths">\n'
  + '</head>\n<body>\n' + body + '\n</body>\n</html>\n';
await writeFile(join(ROOT, 'docs', 'index.html'), page);
console.log(`docs/index.html written (${page.length} bytes)`);
