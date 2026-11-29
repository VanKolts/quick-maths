#!/usr/bin/env node
/* Make the site's icons from the logo: + − × ÷ in ink, the × in red pen (the same drawing as .logo in drill.html).
     docs/icon.svg              browser-tab icon for browsers that take SVG (Chrome, Firefox, Edge); light ink in a dark browser
     docs/icon-32.png           tab, bookmark and pinned-tab icon for Safari, which has no confirmed support for SVG tab icons;
     docs/icon-192.png            a rounded cream tile, so it shows on a dark tab bar too. 192 is the size Android asks for
     docs/apple-touch-icon.png  iPhone/iPad home-screen icon, 180 px, the mark on cream paper (iOS rounds the corners)
   Needs ImageMagick (`magick`) for the PNGs.  Run:  node scripts/make-icons.mjs */
import { writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const INK = '#1C1B18', PEN = '#B02218', PAPER = '#FCFAF4';     // light theme, from drill.html :root
const INK_D = '#ECE7DC', PEN_D = '#EE8B7E';                    // dark theme

// the mark on a 64-unit square: [x1, y1, x2, y2, pen?] strokes 6 wide with round ends, and dots of radius 3.5
const LINES = [[10, 19, 28, 19], [19, 10, 19, 28],   // +
  [36, 19, 54, 19],                                  // −
  [12, 38, 26, 52, 1], [26, 38, 12, 52, 1],          // × in red pen
  [36, 45, 54, 45]];                                 // ÷
const DOTS = [[45, 36], [45, 54]];

// tab icon: no background, so it sits on the browser's own tab colour
const tab = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`
  + `<style>.ink{stroke:${INK}}.pen{stroke:${PEN}}.dot{fill:${INK}}`
  + `@media (prefers-color-scheme:dark){.ink{stroke:${INK_D}}.pen{stroke:${PEN_D}}.dot{fill:${INK_D}}}</style>`
  + `<g stroke-width="6" stroke-linecap="round">`
  + LINES.map(([a, b, c, d, pen]) => `<line class="${pen ? 'pen' : 'ink'}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join('')
  + `</g>` + DOTS.map(([x, y]) => `<circle class="dot" cx="${x}" cy="${y}" r="3.5"/>`).join('') + `</svg>\n`;
await writeFile(join(ROOT, 'docs', 'icon.svg'), tab);

// PNGs, drawn with ImageMagick's own primitives, not from SVG: its built-in SVG reader thins the strokes and ignores
// their colours. Drawn at 8x and scaled down, so the small sizes are smooth.
//   size   the PNG's width and height in pixels
//   mark   the mark's share of the width (64 units -> mark x size, centred)
//   round  corner radius as a share of the width; 0 = square paper to the edges (iOS rounds a home-screen icon itself)
function png(file, size, mark, round) {
  const S = size * 8, k = S * mark / 64, o = (S - 64 * k) / 2, px = v => (v * k + o).toFixed(2);
  const args = ['-size', `${S}x${S}`, round ? 'xc:none' : 'xc:' + PAPER];
  if (round) args.push('-fill', PAPER, '-draw', `roundrectangle 0,0 ${S - 1},${S - 1} ${S * round},${S * round}`);
  args.push('-fill', 'none', '-strokewidth', (6 * k).toFixed(2));
  for (const [a, b, c, d, pen] of LINES)
    args.push('-stroke', pen ? PEN : INK, '-draw', `stroke-linecap round line ${px(a)},${px(b)} ${px(c)},${px(d)}`);
  args.push('-stroke', 'none', '-fill', INK);
  for (const [x, y] of DOTS) args.push('-draw', `circle ${px(x)},${px(y)} ${px(x + 3.5)},${px(y)}`);
  execFileSync('magick', [...args, '-resize', `${size}x${size}`, join(ROOT, 'docs', file)]);
}
png('apple-touch-icon.png', 180, 0.7, 0);
png('icon-32.png', 32, 0.84, 0.22);
png('icon-192.png', 192, 0.7, 0.22);
console.log('docs/icon.svg, icon-32.png, icon-192.png and apple-touch-icon.png written');
