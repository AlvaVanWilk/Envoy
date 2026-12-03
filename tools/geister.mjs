// Draws the spirits of the Wege (js/world/wege.js) in the simple style of the
// first spirits: one soft shape with a gentle gradient, a fine outline and two
// pale eyes. They stand in until the user's own pictures come (she makes them
// with Midjourney); a picture of hers in assets/monster/ is never drawn over.
//
//     node tools/geister.mjs            draws the missing ones
//     node tools/geister.mjs --alle     draws all of them anew (overwrites!)
//
// 512 × 512, transparent, drawn as SVG and photographed with the browser
// that also tests the app (Playwright).

import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')); }

const eyes = (x1, x2, y, open = true) => (open
  ? `<ellipse cx="${x1}" cy="${y}" rx="12" ry="5" fill="#dfe6e8"/><ellipse cx="${x2}" cy="${y}" rx="12" ry="5" fill="#dfe6e8"/>`
  : `<path d="M ${x1 - 12} ${y} q 12 7 24 0 M ${x2 - 12} ${y} q 12 7 24 0" stroke="#dfe6e8" stroke-width="4" fill="none" stroke-linecap="round"/>`);
const grad = (id, a, b) => `<radialGradient id="${id}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const body = (d, fill) => `<path d="${d}" fill="url(#${fill})" stroke="#2a2f33" stroke-width="2.5" stroke-opacity="0.6"/>`;

// id -> the drawing
const SPIRITS = {
  // the Steilwand: dizziness, a body that turns around itself
  schwindel: () => `${grad('g', '#a7b8a4', '#5f6f5c')}
    ${body('M256 120 C 340 120 370 200 360 270 C 350 350 300 410 256 420 C 200 410 150 350 150 270 C 150 190 180 120 256 120 Z', 'g')}
    <path d="M256 300 m -70 0 a 70 70 0 1 1 140 0 a 52 52 0 1 1 -104 0 a 36 36 0 1 1 72 0 a 20 20 0 1 1 -40 0" fill="none" stroke="#3d4a3b" stroke-width="5" stroke-opacity="0.45"/>
    ${eyes(226, 286, 210)}`,
  // the Adlerhorst: always one step higher, looking down
  vergleicher: () => `${grad('g', '#9aa3b3', '#4c5463')}
    <rect x="186" y="380" width="140" height="40" rx="6" fill="#5b5f66" stroke="#2a2f33" stroke-width="2.5" stroke-opacity="0.6"/>
    ${body('M256 110 C 300 110 312 150 304 190 C 298 230 320 300 330 380 L 182 380 C 192 300 214 230 208 190 C 200 150 212 110 256 110 Z', 'g')}
    ${eyes(236, 278, 168, false)}`,
  // the verschüttete Treppe: yesterday, heavy as rubble
  gestern: () => `${grad('g', '#8b8172', '#4a433a')}
    ${body('M120 410 L 140 250 C 150 200 200 175 256 175 C 320 175 365 205 375 255 L 392 410 Z', 'g')}
    <path d="M170 300 l 30 25 l -10 40 M 330 280 l -25 30 l 15 35 M 250 380 l 10 -30" stroke="#2f2a24" stroke-width="4" fill="none" stroke-opacity="0.5"/>
    ${eyes(226, 286, 260)}`,
  // the Steintür: the one who waits for you to think you cannot
  tuerhueter: () => `${grad('g', '#7d8da0', '#3a4656')}
    ${body('M170 420 L 170 170 C 170 120 210 96 256 96 C 302 96 342 120 342 170 L 342 420 Z', 'g')}
    <path d="M256 120 L 256 420" stroke="#2a3440" stroke-width="3" stroke-opacity="0.35"/>
    <path d="M200 300 C 230 330 282 330 312 300" stroke="#2a3440" stroke-width="10" fill="none" stroke-linecap="round" stroke-opacity="0.55"/>
    ${eyes(222, 290, 200)}`,
  // the Hoher Pfad: says the way back would be shorter
  umkehrer: () => `${grad('g', '#9fb2c2', '#556777')}
    ${body('M300 150 C 370 160 390 240 370 310 C 350 380 300 410 250 410 C 180 410 140 360 145 300 C 150 230 200 140 300 150 Z', 'g')}
    <path d="M150 250 C 100 240 80 200 100 170 M 100 170 l -6 26 M 100 170 l 24 10" stroke="#556777" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${eyes(190, 236, 250)}`,
  // the fernen Gipfel: every step heavier than the last
  bleifuss: () => `${grad('g', '#7a7f86', '#33373c')}
    ${body('M256 150 C 300 150 318 190 320 230 C 324 290 370 330 370 370 C 370 400 330 405 256 405 C 182 405 142 400 142 370 C 142 330 188 290 192 230 C 194 190 212 150 256 150 Z', 'g')}
    <rect x="160" y="400" width="70" height="34" rx="8" fill="#2c2f33"/><rect x="282" y="400" width="70" height="34" rx="8" fill="#2c2f33"/>
    ${eyes(230, 282, 225)}`,
  // the Nebelinsel: a current that pulls where you did not want to go
  stroemung: () => `${grad('g', '#8fc3c0', '#3e7470')}
    ${body('M120 300 C 160 220 230 200 290 230 C 340 255 380 240 400 200 C 420 260 390 330 320 345 C 260 358 220 330 180 350 C 150 365 125 345 120 300 Z', 'g')}
    <path d="M90 360 C 140 380 200 370 240 385 M 110 400 C 170 415 230 405 280 420" stroke="#8fc3c0" stroke-width="5" fill="none" stroke-opacity="0.55" stroke-linecap="round"/>
    ${eyes(300, 345, 270)}`,
  // the versunkene Halle: what lies on the ground and waits to be looked at
  verdraengte: () => `${grad('g', '#4a5d86', '#1d2640')}
    ${body('M256 170 C 340 170 380 230 380 300 C 380 370 330 420 256 420 C 182 420 132 370 132 300 C 132 230 172 170 256 170 Z', 'g')}
    <circle cx="300" cy="140" r="10" fill="none" stroke="#9fb4d8" stroke-width="3"/><circle cx="270" cy="105" r="7" fill="none" stroke="#9fb4d8" stroke-width="3"/><circle cx="292" cy="75" r="5" fill="none" stroke="#9fb4d8" stroke-width="3"/>
    ${eyes(224, 288, 290, false)}`,
  // the schmaler Grat: pushes left, then right, never hard, always enough
  wankelmut: () => `${grad('g', '#b29bb4', '#634d66')}
    <g transform="rotate(-12 256 300)">${body('M256 140 C 330 140 350 200 340 250 C 330 300 360 340 350 380 C 340 420 300 425 256 425 C 212 425 172 420 162 380 C 152 340 182 300 172 250 C 162 200 182 140 256 140 Z', 'g')}</g>
    <path d="M150 230 C 120 250 120 280 140 300 M 362 300 C 392 320 392 350 372 370" stroke="#634d66" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${eyes(222, 280, 236)}`,
  // the Windsteg: restlessness that tugs at whatever hangs still
  unrast: () => `${grad('g', '#d6d1b0', '#8a8460')}
    ${body('M256 100 C 290 160 340 190 340 260 C 340 330 300 400 256 410 C 212 400 172 330 172 260 C 172 210 200 190 210 150 C 228 175 236 190 240 200 C 245 160 250 130 256 100 Z', 'g')}
    <path d="M80 220 L 160 230 M 60 270 L 160 275 M 90 320 L 165 318" stroke="#c8c3a2" stroke-width="5" stroke-linecap="round" stroke-opacity="0.6"/>
    ${eyes(234, 280, 280)}`,
  // the Klause: noise that talks when it gets quiet
  laerm: () => `${grad('g', '#c8a46a', '#7a5a2a')}
    ${body('M256 160 C 330 160 370 215 370 285 C 370 360 320 410 256 410 C 192 410 142 360 142 285 C 142 215 182 160 256 160 Z', 'g')}
    <ellipse cx="256" cy="330" rx="34" ry="26" fill="#3a2a14"/>
    <path d="M395 250 C 415 280 415 320 395 350 M 420 225 C 450 270 450 330 420 375 M 117 250 C 97 280 97 320 117 350 M 92 225 C 62 270 62 330 92 375" stroke="#c8a46a" stroke-width="6" fill="none" stroke-linecap="round" stroke-opacity="0.7"/>
    ${eyes(222, 290, 250)}`,
};

const all = process.argv.includes('--alle');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
for (const [id, draw] of Object.entries(SPIRITS)) {
  const out = path.join(ROOT, 'assets', 'monster', `${id}.png`);
  if (existsSync(out) && !all) { console.log(`${id}: schon da, bleibt`); continue; }
  await page.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs></defs>${draw()}</svg></body></html>`);
  await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: 512, height: 512 } });
  console.log(`${id}: gezeichnet`);
}
await browser.close();
