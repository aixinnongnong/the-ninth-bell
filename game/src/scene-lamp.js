// scene-lamp.js — the lamp room: Fresnel lens, glass gallery, fog bell.
import {
  C, rr, grad, radial, rng, flicker, shadowEllipse, glow, woodPlanks,
  rainStreaks, padlock, rivets, vignette, grainSpeckle, txt, shade, flame,
} from './draw-helpers.js';
import { gear } from './scene-cellar.js';

export const HOTSPOTS = [
  { id: 'lens',      x: 486,  y: 132, w: 308, h: 330, label: 'Fresnel lens' },
  { id: 'mechanism', x: 524,  y: 448, w: 232, h: 146, label: 'Clockwork mechanism' },
  { id: 'reservoir', x: 146,  y: 344, w: 168, h: 240, label: 'Oil reservoir' },
  { id: 'toolbox',   x: 806,  y: 486, w: 228, h: 130, label: 'Keeper\u2019s toolbox' },
  { id: 'bell',      x: 1036, y: 122, w: 190, h: 316, label: 'Fog bell' },
  { id: 'stairsDown', x: 32,  y: 396, w: 158, h: 228, label: 'Stairs down' },
  { id: 'shutter',   x: 282,  y: 68,  w: 200, h: 134, label: 'Storm shutter' },
  { id: 'gallery',   x: 36,   y: 56,  w: 1208, h: 62, label: 'Glass gallery' },
  { id: 'signalHatch', x: 836, y: 140, w: 150, h: 300, label: 'Signal room hatch' },
];

export function hotspotVisible(S, id) { return true; }

export function draw(ctx, S, t) {
  const F = S.flags || {};
  const lit = !!F.lampLit;
  const clean = !!F.lensClean;

  drawGallery(ctx, F, t);
  if (lit) drawBeams(ctx, t);
  drawShutters(ctx, F);
  drawSignalHatch(ctx, F, t);
  drawFloor(ctx, F, t);
  drawStairsDown(ctx, t);
  drawReservoir(ctx, F, t);
  drawToolbox(ctx, F);
  drawBell(ctx, S, t);
  drawPedestal(ctx, F, t);
  drawLens(ctx, F, t);

  if (lit) {
    glow(ctx, 640, 298, 520, '255,214,140', 0.30 * flicker(t, 31));
    glow(ctx, 640, 560, 460, '255,190,110', 0.12);
  } else {
    glow(ctx, 640, 298, 300, '140,190,220', 0.08);
  }
  vignette(ctx, lit ? 0.3 : 0.44);
  grainSpeckle(ctx, 139, 340, 0.04);
}

// ------------------------------------------------------------ the gallery
function drawGallery(ctx, F, t) {
  const lit = !!F.lampLit;
  // night sky + sea across the whole glass band
  ctx.fillStyle = grad(ctx, 0, 44, 0, 470, [[0, '#081a2a'], [0.5, '#12334a'], [0.58, '#0e2c42'], [1, '#081e30']]);
  ctx.fillRect(0, 44, 1280, 470);
  // stars through breaks in the cloud
  const rs = rng(149);
  for (let i = 0; i < 90; i++) {
    const sx = rs() * 1280, sy = 52 + rs() * 190;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 2.3));
    ctx.fillStyle = `rgba(225,240,250,${0.5 * tw})`;
    ctx.fillRect(sx, sy, 1.8, 1.8);
  }
  // moon, top-left, halo through cloud
  glow(ctx, 196, 116, 110, '205,228,245', 0.55);
  ctx.fillStyle = '#e9f0f2';
  ctx.beginPath(); ctx.arc(196, 116, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,182,198,0.55)';
  for (const [mx, my, mr] of [[186, 108, 6], [206, 126, 4.4], [198, 102, 3.2]]) {
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
  }
  // scudding storm cloud
  ctx.fillStyle = 'rgba(7,18,30,0.78)';
  for (let i = 0; i < 7; i++) {
    const cy = 66 + i * 30;
    const off = ((t * (14 + i * 5) + i * 340) % 1560) - 140;
    ctx.beginPath();
    ctx.ellipse(off, cy, 170, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(off + 90, cy + 10, 120, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(off - 100, cy + 8, 110, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // lightning flash, occasional
  const cyc = t % 11;
  if (cyc < 0.08 || (cyc > 0.15 && cyc < 0.28)) {
    ctx.fillStyle = 'rgba(212,230,255,0.30)';
    ctx.fillRect(0, 44, 1280, 300);
    // bolt silhouette far right
    ctx.strokeStyle = 'rgba(235,245,255,0.9)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(1136, 58); ctx.lineTo(1112, 128); ctx.lineTo(1132, 128);
    ctx.lineTo(1104, 206); ctx.lineTo(1148, 118); ctx.lineTo(1128, 118); ctx.lineTo(1152, 58);
    ctx.stroke();
  }
  // horizon + headlands
  ctx.fillStyle = '#0a2033';
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.lineTo(150, 272); ctx.lineTo(300, 296); ctx.lineTo(430, 288);
  ctx.lineTo(1280, 292); ctx.lineTo(1280, 316); ctx.lineTo(0, 316); ctx.closePath(); ctx.fill();
  // sea: whitecaps, swell lines
  const rw = rng(151);
  for (let i = 0; i < 110; i++) {
    const wy = 312 + rw() * 150;
    const wx = rw() * 1280;
    const wl = 16 + rw() * 58 * (0.4 + (wy - 312) / 150);
    const ph = Math.sin(t * 2.0 + i * 1.9) * 6;
    ctx.strokeStyle = `rgba(175,218,228,${0.13 + rw() * 0.38})`;
    ctx.lineWidth = 1.6 + (wy - 312) / 150 * 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx + ph, wy);
    ctx.quadraticCurveTo(wx + ph + wl / 2, wy - 5, wx + ph + wl, wy);
    ctx.stroke();
  }
  // moon glitter
  for (let i = 0; i < 26; i++) {
    const gy = 316 + i * 5.6;
    const gw = 12 + i * 2.6 + Math.sin(t * 3.2 + i * 2.2) * 10;
    ctx.fillStyle = `rgba(220,238,248,${0.30 - i * 0.009})`;
    ctx.fillRect(196 - gw / 2, gy, gw, 2.2);
  }
  // rocks + surf at the tower foot, bottom corners
  for (const [rx, dir] of [[0, 1], [1280, -1]]) {
    ctx.fillStyle = '#0c1e2c';
    ctx.beginPath();
    ctx.moveTo(rx, 514);
    ctx.lineTo(rx + dir * 210, 514);
    ctx.lineTo(rx + dir * 150, 448);
    ctx.lineTo(rx + dir * 74, 470);
    ctx.lineTo(rx, 438);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(220,240,246,${0.5 + 0.3 * Math.sin(t * 1.8 + dir)})`;
    ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx + dir * 196, 506);
    ctx.quadraticCurveTo(rx + dir * 140, 452 + Math.sin(t * 2.2) * 5, rx + dir * 70, 474);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220,240,246,0.3)'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(rx + dir * 214, 514);
    ctx.quadraticCurveTo(rx + dir * 150, 470, rx + dir * 88, 492);
    ctx.stroke();
  }

  drawShip(ctx, F, t);

  // ---- glazing bars: diamond panes all round ----
  ctx.strokeStyle = 'rgba(16,24,30,0.92)'; ctx.lineWidth = 7;
  for (let x = 64; x <= 1280; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, 514); ctx.stroke();
  }
  ctx.lineWidth = 6;
  for (const y of [44, 196, 356, 514]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  // diagonal lattice in the top band
  ctx.strokeStyle = 'rgba(16,24,30,0.55)'; ctx.lineWidth = 3.4;
  for (let x = -160; x < 1280; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x + 76, 44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x + 76, 196); ctx.stroke();
  }
  // glass sheen + rain on the panes
  ctx.fillStyle = 'rgba(170,215,232,0.05)';
  ctx.beginPath();
  ctx.moveTo(120, 514); ctx.lineTo(420, 44); ctx.lineTo(560, 44); ctx.lineTo(260, 514);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(880, 514); ctx.lineTo(1120, 44); ctx.lineTo(1200, 44); ctx.lineTo(960, 514);
  ctx.closePath(); ctx.fill();
  rainStreaks(ctx, t, 0, 44, 1280, 470, 130, 0.34);
  // droplets
  const rd = rng(157);
  ctx.fillStyle = 'rgba(200,228,240,0.5)';
  for (let i = 0; i < 70; i++) {
    const dx = rd() * 1280;
    const dy = 50 + ((rd() * 450 + t * (5 + rd() * 12)) % 450);
    ctx.beginPath(); ctx.ellipse(dx, dy, 1.7, 2.7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // condensation creeping from the bottom rail
  ctx.fillStyle = grad(ctx, 0, 440, 0, 514, [[0, 'rgba(200,228,240,0)'], [1, 'rgba(200,228,240,0.20)']]);
  ctx.fillRect(0, 440, 1280, 74);
  // sill rail
  ctx.fillStyle = '#1c262e'; ctx.fillRect(0, 506, 1280, 14);
  ctx.fillStyle = 'rgba(230,242,248,0.14)'; ctx.fillRect(0, 506, 1280, 3);
  rivets(ctx, 40, 513, 1200, 0, 13, '#5a6a72');
}

// ------------------------------------------------------------------- ship
function drawShip(ctx, F, t) {
  const lit = !!F.lampLit;
  // nearer & brighter once the light is burning: she is turning toward it
  const s = lit ? 1.28 : 0.92;
  const x = lit ? 952 : 1006;
  const y = (lit ? 330 : 318) + Math.sin(t * 0.9) * 3.4;
  const roll = Math.sin(t * 0.9 + 0.6) * 0.022;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(roll); ctx.scale(s, s);
  const hull = lit ? '#16242f' : '#0d1c29';
  const rim = lit ? 'rgba(255,214,150,0.75)' : 'rgba(170,210,228,0.4)';
  // hull
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-96, 0); ctx.lineTo(104, 0); ctx.lineTo(84, 30); ctx.lineTo(-66, 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rim; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-96, 0); ctx.lineTo(104, 0); ctx.stroke();
  // bow wave + wake foam
  ctx.strokeStyle = 'rgba(225,242,248,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(88, 26); ctx.quadraticCurveTo(122, 20, 140, 30); ctx.stroke();
  ctx.strokeStyle = 'rgba(225,242,248,0.4)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-70, 28); ctx.quadraticCurveTo(-120, 34, -168, 30); ctx.stroke();
  // superstructure
  ctx.fillStyle = hull;
  ctx.fillRect(-58, -30, 74, 30);
  ctx.fillRect(-44, -48, 48, 20);
  ctx.fillRect(30, -20, 40, 20);
  // funnel with smoke
  ctx.fillRect(-16, -76, 17, 30);
  ctx.fillStyle = lit ? '#5e2c2c' : '#331f22';
  ctx.fillRect(-16, -76, 17, 9);
  ctx.fillStyle = 'rgba(190,205,215,0.30)';
  for (let i = 0; i < 5; i++) {
    const px = -8 - i * 17 - ((t * 26 + i * 23) % 18);
    const py = -82 - i * 8 + Math.sin(t * 1.6 + i) * 3;
    ctx.beginPath(); ctx.ellipse(px, py, 11 + i * 5, 6 + i * 2.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // masts + rigging
  ctx.strokeStyle = hull; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(66, 0); ctx.lineTo(66, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-76, 0); ctx.lineTo(-76, -66); ctx.stroke();
  ctx.strokeStyle = lit ? 'rgba(230,240,246,0.55)' : 'rgba(190,215,228,0.3)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(66, -88); ctx.lineTo(102, -2);
  ctx.moveTo(66, -88); ctx.lineTo(-8, -74);
  ctx.moveTo(-76, -66); ctx.lineTo(-94, -2);
  ctx.moveTo(-76, -66); ctx.lineTo(-18, -72);
  ctx.stroke();
  // lit portholes + deck lights — her people, waiting on the light
  const glowA = lit ? 0.95 : 0.65;
  for (let i = 0; i < 7; i++) {
    const px = -52 + i * 21;
    glow(ctx, px, 13, lit ? 17 : 12, '255,205,130', 0.75 * glowA);
    ctx.fillStyle = '#ffd98f';
    ctx.beginPath(); ctx.arc(px, 13, 3, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    const px = -50 + i * 17;
    glow(ctx, px, -16, 13, '255,205,130', 0.7 * glowA);
    ctx.fillStyle = '#ffe2a8'; ctx.fillRect(px - 3.4, -19, 6.8, 6.8);
  }
  // masthead + stern lights
  glow(ctx, 66, -90, 22, '255,240,210', 0.9);
  ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(66, -90, 3.6, 0, Math.PI * 2); ctx.fill();
  glow(ctx, -94, -8, 15, '255,120,90', 0.8);
  ctx.fillStyle = '#ff9a7a'; ctx.beginPath(); ctx.arc(-94, -8, 3, 0, Math.PI * 2); ctx.fill();
  // name board
  if (lit) txt(ctx, 'S.S. MERIDIAN', 6, 21, 10.5, 'rgba(240,230,205,0.9)', 'center', true);
  ctx.restore();
  // her lights reflected in the swell
  const ry = y + 34 * s;
  for (let i = 0; i < 10; i++) {
    const gw = 30 + i * 9 + Math.sin(t * 3 + i * 2) * 12;
    ctx.fillStyle = `rgba(255,205,130,${(lit ? 0.30 : 0.18) - i * 0.022})`;
    ctx.fillRect(x - gw / 2, ry + i * 5.2, gw, 2.2);
  }
}

// ------------------------------------------------------------------ beams
function drawBeams(ctx, t) {
  const cx = 640, cy = 298;
  const ang = t * 0.42;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const dir of [0, Math.PI]) {
    const a = ang + dir;
    const ex = cx + Math.cos(a) * 900, ey = cy + Math.sin(a) * 300;
    const spread = 0.085;
    const g = grad(ctx, cx, cy, ex, ey, [
      [0, 'rgba(255,232,175,0.62)'], [0.4, 'rgba(255,214,140,0.30)'], [1, 'rgba(255,205,130,0)'],
    ]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a - spread) * 920, cy + Math.sin(a - spread) * 330);
    ctx.lineTo(cx + Math.cos(a + spread) * 920, cy + Math.sin(a + spread) * 330);
    ctx.closePath(); ctx.fill();
    // hot core
    const g2 = grad(ctx, cx, cy, ex, ey, [[0, 'rgba(255,250,228,0.8)'], [1, 'rgba(255,240,200,0)']]);
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a - spread * 0.36) * 920, cy + Math.sin(a - spread * 0.36) * 330);
    ctx.lineTo(cx + Math.cos(a + spread * 0.36) * 920, cy + Math.sin(a + spread * 0.36) * 330);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// --------------------------------------------------------------- shutters
function drawShutters(ctx, F) {
  const shutter = (x, y, w, h, openFrac, label) => {
    shadowEllipse(ctx, x + w / 2, y + h + 10, w / 2, 8, 0.35);
    ctx.fillStyle = '#232d34'; rr(ctx, x - 6, y - 6, w + 12, h + 12, 8); ctx.fill();
    ctx.strokeStyle = '#10181d'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.save();
    rr(ctx, x, y, w, h, 5); ctx.clip();
    // slats, angled; openFrac slides the panel up
    const lift = openFrac * (h - 26);
    for (let sy = y - lift; sy < y + h; sy += 17) {
      ctx.fillStyle = grad(ctx, 0, sy, 0, sy + 17, [[0, '#4a5a52'], [0.55, '#33423c'], [1, '#1c2822']]);
      ctx.fillRect(x, sy, w, 16);
      ctx.fillStyle = 'rgba(230,242,238,0.16)'; ctx.fillRect(x, sy, w, 2.6);
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, sy + 13.4, w, 2.6);
    }
    // centre stile + handle
    ctx.fillStyle = 'rgba(16,24,20,0.85)'; ctx.fillRect(x + w / 2 - 5, y, 10, h);
    ctx.restore();
    ctx.strokeStyle = '#39424b'; ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 5); ctx.stroke();
    rivets(ctx, x + 12, y + 10, w - 24, h - 20, 3, '#7d8b92');
    // pull handle + chain
    ctx.strokeStyle = C.brass; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h - 20, 11, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.strokeStyle = '#59636c'; ctx.lineWidth = 2.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.ellipse(x + w - 14, y + h + 8 + i * 10, 3.6, 5.2, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.stroke();
    }
    if (label) txt(ctx, label, x + w / 2, y + 18, 11, 'rgba(240,230,205,0.85)', 'center', true);
  };
  shutter(290, 76, 184, 118, F.shutterOpen ? 0.82 : 0.12, 'STORM SHUTTER');
  shutter(806, 76, 184, 118, 0.3, null);
}

// ---------------------------------------------------------- signal hatch
function drawSignalHatch(ctx, F, t) {
  const open = !!F.signalOpen;
  const px = 818, py = 96, pw = 184, ph = 356; // bulkhead panel over the glass
  shadowEllipse(ctx, px + pw / 2, py + ph + 6, pw / 2, 10, 0.45);
  // riveted iron bulkhead the hatch is set into
  ctx.fillStyle = grad(ctx, px, py, px + pw, py, [[0, '#33424a'], [0.45, '#42545e'], [1, '#232f37']]);
  rr(ctx, px, py, pw, ph, 10); ctx.fill();
  ctx.strokeStyle = '#10181d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(230,242,248,0.13)'; ctx.fillRect(px + 4, py + 4, pw - 8, 4);
  ctx.strokeStyle = 'rgba(10,16,20,0.45)'; ctx.lineWidth = 2;
  rr(ctx, px + 9, py + 9, pw - 18, ph - 18, 8); ctx.stroke();
  rivets(ctx, px + 16, py + 16, pw - 32, ph - 32, 5, '#7d8b92');
  // rust weeps from the lower rivets
  for (const rx of [px + 30, px + pw - 38]) {
    ctx.fillStyle = 'rgba(138,74,46,0.4)';
    ctx.fillRect(rx, py + ph - 66, 6, 52);
  }

  // stencilled sign above the door
  const sx = px + pw / 2, sy = py + 26;
  ctx.fillStyle = grad(ctx, sx - 66, sy - 17, sx + 66, sy + 17, [[0, '#1d3438'], [1, '#12242a']]);
  rr(ctx, sx - 66, sy - 17, 132, 34, 5); ctx.fill();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 2.2; ctx.stroke();
  txt(ctx, 'SIGNAL', sx, sy + 1, 23, '#f2e7cb', 'center', true);
  rivets(ctx, sx - 57, sy, 114, 0, 2, C.brass);

  // door opening / leaf geometry (hotspot rect x836..986, y140..440)
  const dx = 848, dy = 150, dw = 126, dh = 290;
  // threshold sill
  ctx.fillStyle = '#1c262e'; rr(ctx, dx - 8, dy + dh, dw + 16, 12, 4); ctx.fill();
  ctx.fillStyle = 'rgba(230,242,248,0.16)'; ctx.fillRect(dx - 8, dy + dh, dw + 16, 3);
  if (open) {
    // warm signal room beyond, light spilling out
    ctx.fillStyle = grad(ctx, dx, dy, dx + dw, dy, [[0, '#2a1a0c'], [0.7, '#6e4416'], [1, '#a86e24']]);
    rr(ctx, dx, dy, dw, dh, 16); ctx.fill();
    glow(ctx, dx + dw - 18, dy + dh / 2, 170, '255,190,100', 0.5 * flicker(t, 17));
    ctx.fillStyle = 'rgba(255,205,130,0.20)';
    ctx.beginPath();
    ctx.moveTo(dx + dw - 6, dy + dh);
    ctx.lineTo(dx + dw + 62, dy + dh + 34);
    ctx.lineTo(dx + 30, dy + dh + 34);
    ctx.lineTo(dx + 44, dy + dh);
    ctx.closePath(); ctx.fill();
  }

  const leaf = () => {
    // riveted iron leaf, rounded hatch corners
    ctx.fillStyle = grad(ctx, dx, dy, dx + dw, dy, [[0, '#4a5a62'], [0.4, '#5e707a'], [0.75, '#42545e'], [1, '#2c383f']]);
    rr(ctx, dx, dy, dw, dh, 16); ctx.fill();
    ctx.strokeStyle = '#10181d'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(10,16,20,0.5)'; ctx.lineWidth = 2.2;
    rr(ctx, dx + 10, dy + 10, dw - 20, dh - 20, 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,242,248,0.14)'; ctx.lineWidth = 1.6;
    rr(ctx, dx + 13, dy + 13, dw - 26, dh - 26, 10); ctx.stroke();
    rivets(ctx, dx + 17, dy + 17, dw - 34, dh - 34, 4, '#8a959e');
    // horizontal stiffening ribs
    for (const ry of [dy + 108, dy + 238]) {
      ctx.fillStyle = 'rgba(10,16,20,0.35)'; ctx.fillRect(dx + 12, ry, dw - 24, 8);
      ctx.fillStyle = 'rgba(230,242,248,0.16)'; ctx.fillRect(dx + 12, ry - 3, dw - 24, 3);
    }
    // round porthole
    const pcx = dx + dw / 2, pcy = dy + 62;
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(pcx, pcy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = open
      ? grad(ctx, pcx, pcy - 24, pcx, pcy + 24, [[0, '#ffd98f'], [1, '#a86e24']])
      : grad(ctx, pcx, pcy - 24, pcx, pcy + 24, [[0, '#1b4258'], [1, '#0d2438']]);
    ctx.beginPath(); ctx.arc(pcx, pcy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.brass; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(pcx, pcy, 27, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = C.brass;
      ctx.beginPath(); ctx.arc(pcx + Math.cos(a) * 27, pcy + Math.sin(a) * 27, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(235,248,255,0.55)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(pcx, pcy, 17, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
    // wheel handle
    const wcx = pcx, wcy = dy + 176, wr = 31;
    ctx.save(); ctx.translate(wcx, wcy); ctx.rotate(open ? 0.7 : 0.25);
    ctx.strokeStyle = '#232d34'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, wr, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#7d8b92'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, wr, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
    ctx.strokeStyle = '#39464f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * wr, Math.sin(a) * wr); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(wcx, wcy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(wcx, wcy, 5, 0, Math.PI * 2); ctx.fill();
    if (!open) txt(ctx, 'KEEP LOCKED', pcx, dy + dh - 26, 12.5, 'rgba(242,231,203,0.85)', 'center', true);
  };

  if (open) {
    // leaf swung ajar on its left hinge, foreshortened
    ctx.save();
    ctx.translate(dx, 0); ctx.transform(0.66, 0, -0.045, 1, 0, 0); ctx.translate(-dx, 0);
    leaf();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,220,160,0.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(dx + dw * 0.66 - 4, dy + 14); ctx.lineTo(dx + dw * 0.66 - 17, dy + dh - 14); ctx.stroke();
    padlock(ctx, dx + dw + 2, dy + 148, 26, true);
  } else {
    leaf();
    // hinges on the left, hasp + padlock on the right
    for (const hy of [dy + 44, dy + dh - 58]) {
      ctx.fillStyle = '#232d34'; rr(ctx, dx - 7, hy, 16, 30, 4); ctx.fill();
      rivets(ctx, dx + 1, hy + 7, 0, 16, 1, '#8a959e');
    }
    ctx.fillStyle = '#232d34'; rr(ctx, dx + dw - 22, dy + 122, 30, 20, 4); ctx.fill();
    ctx.strokeStyle = '#10181d'; ctx.lineWidth = 2; ctx.stroke();
    padlock(ctx, dx + dw - 7, dy + 156, 36, false);
  }
}

// ------------------------------------------------------------------ floor
function drawFloor(ctx, F, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 514, 1280, 126); ctx.clip();
  ctx.fillStyle = '#2a343b'; ctx.fillRect(0, 514, 1280, 126);
  // radial iron deck plates around the pedestal
  const rf = rng(163);
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    ctx.fillStyle = shade('#3d4a52', 0.8 + rf() * 0.36);
    ctx.beginPath();
    ctx.moveTo(640, 640);
    ctx.ellipse(640, 640, 780, 190, 0, Math.PI + a0, Math.PI + a0 + Math.PI / 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(8,14,18,0.65)'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  for (const [rx, ry] of [[300, 74], [520, 126], [760, 178]]) {
    ctx.strokeStyle = 'rgba(8,14,18,0.55)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(640, 640, rx, ry, 0, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,242,248,0.10)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(640, 637, rx, ry, 0, Math.PI, Math.PI * 2); ctx.stroke();
  }
  // deck rivets
  for (let i = 0; i < 28; i++) {
    const a = Math.PI + (i / 27) * Math.PI;
    const px = 640 + Math.cos(a) * 505, py = 640 + Math.sin(a) * 122;
    if (py < 518) continue;
    ctx.fillStyle = '#59636c';
    ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.arc(px - 1, py - 1, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  // wet sheen + light pool under the lens
  const pool = radial(ctx, 640, 580, 30, 560, [
    [0, F.lampLit ? 'rgba(255,205,130,0.26)' : 'rgba(150,200,225,0.10)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  ctx.fillStyle = pool; ctx.fillRect(0, 514, 1280, 126);
  ctx.fillStyle = grad(ctx, 0, 514, 0, 640, [[0, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.4)']]);
  ctx.fillRect(0, 514, 1280, 126);
  ctx.restore();
  // coir mat + a dropped polishing cloth
  ctx.fillStyle = '#6e5a3c'; rr(ctx, 452, 600, 376, 30, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(40,30,16,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(40,30,16,0.4)'; ctx.lineWidth = 1.6;
  for (let x = 466; x < 820; x += 18) { ctx.beginPath(); ctx.moveTo(x, 603); ctx.lineTo(x, 627); ctx.stroke(); }
  ctx.fillStyle = '#d8cdb2';
  ctx.beginPath();
  ctx.moveTo(872, 622); ctx.bezierCurveTo(884, 606, 910, 604, 922, 616);
  ctx.bezierCurveTo(916, 630, 884, 634, 872, 622);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,104,74,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
}

// ------------------------------------------------------------ stairs down
function drawStairsDown(ctx, t) {
  const x = 44, y = 420, w = 136;
  shadowEllipse(ctx, x + w / 2, 628, w / 2 + 10, 10, 0.45);
  // hatch frame in the deck
  ctx.fillStyle = '#1c262e'; rr(ctx, x - 8, y + 118, w + 16, 92, 8); ctx.fill();
  ctx.strokeStyle = '#39464f'; ctx.lineWidth = 3; ctx.stroke();
  rivets(ctx, x + 6, y + 128, w - 12, 72, 3, '#7d8b92');
  // open well: steps descending into warm dark
  ctx.save();
  rr(ctx, x, y + 126, w, 76, 5); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y + 126, 0, y + 202, [[0, '#3a2a16'], [1, '#0d0a06']]);
  ctx.fillRect(x, y + 126, w, 76);
  glow(ctx, x + w / 2, y + 196, 90, '255,185,95', 0.5);
  for (let i = 0; i < 4; i++) {
    const sy = y + 140 + i * 17, inset = i * 13;
    ctx.fillStyle = shade('#54626b', 0.9 - i * 0.16);
    ctx.fillRect(x + inset, sy, w - inset * 2, 8);
    ctx.fillStyle = 'rgba(255,220,170,0.20)';
    ctx.fillRect(x + inset, sy, w - inset * 2, 2.4);
  }
  ctx.restore();
  // raised hatch lid on its hinge, warning stripe
  ctx.save(); ctx.translate(x + 4, y + 126); ctx.rotate(-1.12);
  ctx.fillStyle = grad(ctx, 0, -w, 0, 0, [[0, '#4a5a62'], [1, '#2c383f']]);
  rr(ctx, 0, -w, 15, w, 5); ctx.fill();
  ctx.strokeStyle = '#141c22'; ctx.lineWidth = 2.4; ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#c9a83c' : '#22282e';
    ctx.save(); ctx.beginPath(); ctx.rect(1.5, -w + 4 + i * 26, 12, 24); ctx.clip();
    ctx.translate(8, -w + 16 + i * 26); ctx.rotate(0.7); ctx.fillRect(-14, -8, 28, 16);
    ctx.restore();
  }
  ctx.restore();
  // handrail curving down
  ctx.strokeStyle = '#39464f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + w + 6, y + 30); ctx.quadraticCurveTo(x + w + 16, y + 110, x + w - 6, y + 168); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,242,248,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + w + 3, y + 30); ctx.quadraticCurveTo(x + w + 13, y + 110, x + w - 9, y + 168); ctx.stroke();
  ctx.strokeStyle = '#39464f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w + 6, y + 30); ctx.lineTo(x + w + 6, y + 128); ctx.stroke();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(x + w + 6, y + 24, 7, 0, Math.PI * 2); ctx.fill();
  // sign
  ctx.fillStyle = '#e8dcc0'; rr(ctx, x + 18, y + 62, 100, 34, 4); ctx.fill();
  ctx.strokeStyle = '#8a6d2b'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, 'MIND THE', x + 68, y + 73, 11.5, '#4a3208', 'center', true);
  txt(ctx, 'STEP ↓', x + 68, y + 89, 13, '#4a3208', 'center', true);
}

// --------------------------------------------------------------- reservoir
function drawReservoir(ctx, F, t) {
  const x = 166, y = 372, w = 128, h = 196;
  shadowEllipse(ctx, x + w / 2, y + h + 10, w / 2 + 14, 12, 0.5);
  // stand
  ctx.fillStyle = '#2c383f';
  for (const lx of [x + 8, x + w - 22]) ctx.fillRect(lx, y + h - 6, 14, 26);
  ctx.fillRect(x + 2, y + h + 12, w - 4, 9);
  // tank body, riveted seams
  const g = grad(ctx, x, y, x + w, y, [[0, '#5e4a34'], [0.3, '#8a6d4a'], [0.58, '#6e5638'], [1, '#38291a']]);
  ctx.fillStyle = g; rr(ctx, x, y + 18, w, h - 18, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(24,16,8,0.8)'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#7a5f3e';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 20, w / 2, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(24,16,8,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  // filler cap + chain
  ctx.fillStyle = C.brassDark; rr(ctx, x + w / 2 - 15, y - 4, 30, 16, 5); ctx.fill();
  ctx.fillStyle = C.brass; rr(ctx, x + w / 2 - 15, y - 4, 30, 6, 3); ctx.fill();
  ctx.strokeStyle = '#59636c'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.ellipse(x + w / 2 + 16 + i * 6, y + 6 + i * 7, 3.4, 4.8, 0.6, 0, Math.PI * 2); ctx.stroke();
  }
  for (const ry of [y + 66, y + 122]) {
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(x + 2, ry, w - 4, 8);
    ctx.fillStyle = 'rgba(255,230,190,0.18)'; ctx.fillRect(x + 2, ry - 3, w - 4, 3);
    rivets(ctx, x + 14, ry + 4, w - 28, 0, 6, '#4a3620');
  }
  txt(ctx, 'RESERVOIR', x + w / 2, y + 46, 15, 'rgba(244,234,210,0.92)', 'center', true);
  txt(ctx, 'LAMP OIL', x + w / 2, y + 64, 11, 'rgba(244,234,210,0.7)', 'center', true);
  // pressure gauge with a trembling needle
  const gx = x + 36, gy = y + 108, gr = 27;
  ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(gx, gy, gr + 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, gx, gy - gr, gx, gy + gr, [[0, '#f2e7cb'], [1, '#d8c69c']]);
  ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4c3a12'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const big = i % 5 === 0;
    ctx.strokeStyle = i >= 8 ? C.red : '#3a2c16'; ctx.lineWidth = big ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(gx + Math.cos(a) * (gr - 4), gy + Math.sin(a) * (gr - 4));
    ctx.lineTo(gx + Math.cos(a) * (gr - (big ? 11 : 8)), gy + Math.sin(a) * (gr - (big ? 11 : 8)));
    ctx.stroke();
  }
  txt(ctx, '0', gx - 16, gy + 15, 10, '#3a2c16', 'center', true);
  txt(ctx, 'FULL', gx + 13, gy + 15, 8.5, C.red, 'center', true);
  const level = F.reservoirFull ? 0.86 : F.oilIn ? 0.45 : 0.1;
  const na = Math.PI * 0.75 + level * Math.PI * 1.5 + Math.sin(t * 7.3) * 0.012;
  ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(na) * (gr - 8), gy + Math.sin(na) * (gr - 8)); ctx.stroke();
  ctx.fillStyle = '#241a0c'; ctx.beginPath(); ctx.arc(gx, gy, 4, 0, Math.PI * 2); ctx.fill();
  txt(ctx, 'OIL', gx, gy + 17, 8.5, '#6a5228', 'center', true);
  // sight tube
  const sx = x + w - 26;
  ctx.fillStyle = '#2a2f36'; rr(ctx, sx - 7, y + 84, 14, 88, 6); ctx.fill();
  ctx.fillStyle = 'rgba(200,230,238,0.3)'; rr(ctx, sx - 4, y + 88, 8, 80, 4); ctx.fill();
  const lh = 80 * level;
  ctx.fillStyle = '#d88a2e'; rr(ctx, sx - 4, y + 88 + (80 - lh), 8, lh, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,246,0.65)'; ctx.lineWidth = 1.4;
  rr(ctx, sx - 4, y + 88, 8, 80, 4); ctx.stroke();
  for (let i = 0; i <= 4; i++) {
    ctx.fillStyle = 'rgba(244,234,210,0.8)';
    ctx.fillRect(sx + 8, y + 88 + i * 20, 7, 2);
  }
  // feed pipe running up to the lens, with a drip cock
  ctx.strokeStyle = '#8a6d2b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w - 8, y + 44);
  ctx.bezierCurveTo(x + w + 66, y + 30, 520, 330, 556, 356);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,180,0.4)'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x + w - 8, y + 41);
  ctx.bezierCurveTo(x + w + 66, y + 27, 520, 327, 556, 353);
  ctx.stroke();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(x + w + 40, y + 30, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.red; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w + 30, y + 18); ctx.lineTo(x + w + 50, y + 42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w + 50, y + 18); ctx.lineTo(x + w + 30, y + 42); ctx.stroke();
  // hand pump beside the tank
  const px = x - 34;
  ctx.fillStyle = '#39464f'; rr(ctx, px - 11, y + 108, 22, 84, 6); ctx.fill();
  ctx.strokeStyle = '#141c22'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = '#59636c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px, y + 108); ctx.lineTo(px - 26, y + 62); ctx.stroke();
  ctx.fillStyle = C.wood; rr(ctx, px - 40, y + 52, 30, 11, 5); ctx.fill();
  ctx.strokeStyle = '#8a6d2b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(px + 11, y + 176); ctx.quadraticCurveTo(px + 34, y + 190, x + 6, y + 178); ctx.stroke();
}

// ----------------------------------------------------------------- toolbox
function drawToolbox(ctx, F) {
  const x = 822, y = 518, w = 196, h = 92;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 14, 11, 0.5);
  if (F.toolboxOpen) {
    // open chest: tools, spare wicks, a crank handle glinting inside
    ctx.fillStyle = '#17110a'; rr(ctx, x + 8, y + 6, w - 16, 44, 5); ctx.fill();
    const rt = rng(167);
    for (let i = 0; i < 7; i++) {
      const tx = x + 26 + rt() * (w - 52), ty = y + 16 + rt() * 26;
      ctx.strokeStyle = ['#9aa6ae', '#8a6544', '#c19a3f'][i % 3];
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 34 - rt() * 20, ty - 8 + rt() * 14); ctx.stroke();
    }
    glow(ctx, x + w / 2 + 30, y + 26, 52, '255,205,120', 0.5);
    ctx.strokeStyle = C.brassLight; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + 6, y + 34); ctx.lineTo(x + w / 2 + 34, y + 34);
    ctx.lineTo(x + w / 2 + 34, y + 16); ctx.lineTo(x + w / 2 + 56, y + 16);
    ctx.stroke();
    ctx.fillStyle = C.wood; rr(ctx, x + w / 2 + 50, y + 10, 22, 12, 5); ctx.fill();
    // body + thrown-back lid
    woodPlanks(ctx, x, y + 42, w, h - 42, '#6e3434', true, 39, 173);
    ctx.strokeStyle = '#3c1e1e'; ctx.lineWidth = 3; rr(ctx, x, y + 42, w, h - 42, 5); ctx.stroke();
    ctx.save(); ctx.translate(x + w, y + 44); ctx.rotate(0.5);
    woodPlanks(ctx, 0, -54, 15, 54, '#7d4040', true, 15, 179);
    ctx.strokeStyle = '#3c1e1e'; ctx.lineWidth = 2.4; rr(ctx, 0, -54, 15, 54, 4); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = C.brass; rr(ctx, x + w / 2 - 12, y + 48, 24, 16, 3); ctx.fill();
    padlock(ctx, x + 22, y + h - 6, 24, true);
  } else {
    // closed chest with the symbol-dial plate
    woodPlanks(ctx, x, y + 22, w, h - 22, '#6e3434', true, 39, 173);
    ctx.strokeStyle = '#3c1e1e'; ctx.lineWidth = 3; rr(ctx, x, y + 22, w, h - 22, 5); ctx.stroke();
    // domed lid
    ctx.fillStyle = grad(ctx, x, y - 6, x, y + 26, [[0, '#8a4440'], [1, '#5e2c2c']]);
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 26);
    ctx.bezierCurveTo(x + 6, y - 8, x + w - 6, y - 8, x + w + 4, y + 26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3c1e1e'; ctx.lineWidth = 2.6; ctx.stroke();
    // iron bands + corner caps
    for (const bx of [x + 26, x + w - 38]) {
      ctx.fillStyle = '#232a31'; ctx.fillRect(bx, y + 2, 12, h - 2);
      ctx.fillStyle = 'rgba(230,242,248,0.16)'; ctx.fillRect(bx, y + 2, 3, h - 2);
      rivets(ctx, bx + 6, y + 14, 0, h - 28, 1, '#8a959e');
    }
    // carry handle
    ctx.strokeStyle = '#39424b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 4, 30, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.fillStyle = C.wood; rr(ctx, x + w / 2 - 20, y - 28, 40, 11, 5); ctx.fill();
    txt(ctx, 'KEEPER\u2019S TOOLS', x + w / 2, y + 38, 12.5, 'rgba(244,234,210,0.9)', 'center', true);
    // symbol dial plate: sun / moon / wave / star
    const px = x + w / 2, py = y + 68;
    shadowEllipse(ctx, px, py + 26, 84, 7, 0.4);
    ctx.fillStyle = grad(ctx, px - 84, py - 24, px + 84, py + 24, [[0, '#4a525c'], [0.5, '#2e353d'], [1, '#1a2026']]);
    rr(ctx, px - 84, py - 24, 168, 48, 9); ctx.fill();
    ctx.strokeStyle = C.brass; ctx.lineWidth = 2.4; ctx.stroke();
    const glyphs = ['\u2600', '\u263E', '\u2248', '\u2605'];
    const vals = F.toolboxDials || [0, 0, 0, 0];
    glyphs.forEach((gl, i) => {
      const dx = px - 60 + i * 40;
      // rotating symbol window
      ctx.fillStyle = '#f2e7cb'; rr(ctx, dx - 15, py - 16, 30, 32, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
      const shown = glyphs[((vals[i] % 4) + 4) % 4];
      txt(ctx, shown, dx, py + 1, 21, '#2c2416', 'center', true);
      // knurl ticks either side
      ctx.strokeStyle = 'rgba(220,230,240,0.4)'; ctx.lineWidth = 2;
      for (const sgn of [-1, 1]) {
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(dx + sgn * 17, py + k * 9);
          ctx.lineTo(dx + sgn * 20, py + k * 9);
          ctx.stroke();
        }
      }
      txt(ctx, gl, dx, py - 31, 12, C.amberBright, 'center', true);
    });
    rivets(ctx, px - 76, py - 17, 152, 34, 2, C.brass);
  }
}

// --------------------------------------------------------------------- bell
function drawBell(ctx, S, t) {
  const F = S.flags || {};
  const rung = (S.bellRung || 0) > 0;
  const swing = rung ? Math.sin(t * 5.2) * 0.16 : Math.sin(t * 0.9) * 0.03;
  const px = 1130, py = 150;
  // support frame bolted to the gallery
  ctx.strokeStyle = '#2c383f'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px - 74, 470); ctx.lineTo(px - 74, py - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px + 74, 470); ctx.lineTo(px + 74, py - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px - 84, py - 12); ctx.lineTo(px + 84, py - 12); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,242,248,0.18)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(px - 78, 466); ctx.lineTo(px - 78, py); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px + 70, 466); ctx.lineTo(px + 70, py); ctx.stroke();
  for (const fx of [px - 74, px + 74]) {
    ctx.fillStyle = '#1c262e'; rr(ctx, fx - 20, 462, 40, 16, 4); ctx.fill();
    rivets(ctx, fx - 12, 470, 24, 0, 2, '#7d8b92');
  }
  // diagonal braces
  ctx.strokeStyle = '#232d34'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(px - 74, 330); ctx.lineTo(px - 20, py - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px + 74, 330); ctx.lineTo(px + 20, py - 8); ctx.stroke();

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(swing);
  // hanger + crown
  ctx.fillStyle = '#39424b'; rr(ctx, -13, -26, 26, 30, 5); ctx.fill();
  ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(0, -30, 9, 0, Math.PI * 2); ctx.fill();
  // bell body: flared bronze profile
  const g = grad(ctx, -72, 0, 72, 0, [
    [0, '#5e4716'], [0.26, '#a8893c'], [0.46, '#e8c877'], [0.62, '#b8943e'], [1, '#4a380f'],
  ]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-26, 2);
  ctx.bezierCurveTo(-34, 44, -40, 84, -52, 118);
  ctx.bezierCurveTo(-62, 142, -74, 156, -76, 168);
  ctx.lineTo(76, 168);
  ctx.bezierCurveTo(74, 156, 62, 142, 52, 118);
  ctx.bezierCurveTo(40, 84, 34, 44, 26, 2);
  ctx.bezierCurveTo(12, -8, -12, -8, -26, 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(52,38,8,0.85)'; ctx.lineWidth = 2.6; ctx.stroke();
  // verdigris patches
  const rv = rng(181);
  for (let i = 0; i < 16; i++) {
    const vx = -58 + rv() * 116, vy = 26 + rv() * 128;
    if (Math.abs(vx) > 30 + vy * 0.28) continue;
    ctx.fillStyle = `rgba(84,140,124,${0.14 + rv() * 0.26})`;
    ctx.beginPath(); ctx.ellipse(vx, vy, 6 + rv() * 15, 4 + rv() * 9, rv(), 0, Math.PI * 2); ctx.fill();
  }
  // decorative bands + inscription
  for (const [by, bh] of [[34, 7], [128, 9], [152, 12]]) {
    const bw = 30 + by * 0.30;
    ctx.fillStyle = 'rgba(52,38,8,0.55)';
    ctx.beginPath();
    ctx.moveTo(-bw, by); ctx.quadraticCurveTo(0, by + 7, bw, by);
    ctx.lineTo(bw + 2, by + bh); ctx.quadraticCurveTo(0, by + bh + 7, -bw - 2, by + bh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.35)';
    ctx.beginPath();
    ctx.moveTo(-bw, by); ctx.quadraticCurveTo(0, by + 7, bw, by);
    ctx.lineTo(bw, by + 2.6); ctx.quadraticCurveTo(0, by + 9.6, -bw, by + 2.6);
    ctx.closePath(); ctx.fill();
  }
  txt(ctx, '· 1937 ·', 0, 82, 19, 'rgba(58,42,10,0.9)', 'center', true);
  txt(ctx, 'CAST FOR THE REEF LIGHT', 0, 104, 10.5, 'rgba(58,42,10,0.8)', 'center', true);
  // mouth: dark interior + clapper
  ctx.fillStyle = '#241a08';
  ctx.beginPath(); ctx.ellipse(0, 168, 76, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c10';
  ctx.beginPath(); ctx.ellipse(0, 166, 66, 11, 0, 0, Math.PI * 2); ctx.fill();
  const clap = rung ? Math.sin(t * 5.2 + 0.7) * 30 : Math.sin(t * 0.9 + 0.5) * 5;
  ctx.strokeStyle = '#2a2f36'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(clap, 182); ctx.stroke();
  ctx.fillStyle = '#39424b'; ctx.beginPath(); ctx.arc(clap, 190, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(clap - 4, 185, 4, 0, Math.PI * 2); ctx.fill();
  // specular streak
  ctx.strokeStyle = 'rgba(255,246,215,0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, 16);
  ctx.bezierCurveTo(-32, 60, -40, 104, -54, 142);
  ctx.stroke();
  ctx.restore();

  // rope from the clapper arm down to a cleat, with a hand loop
  const ropeTopX = px + Math.sin(swing) * 190;
  ctx.strokeStyle = '#a8895c'; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ropeTopX, py + 186);
  ctx.bezierCurveTo(px + 30, 400, px - 44, 452, px - 58, 512);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,52,26,0.6)'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(ropeTopX + 2, py + 186);
  ctx.bezierCurveTo(px + 33, 400, px - 41, 452, px - 55, 512);
  ctx.stroke();
  ctx.strokeStyle = '#a8895c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(px - 58, 532, 15, 21, 0.16, 0, Math.PI * 2); ctx.stroke();
  // FOG BELL plate on the frame
  const plx = px, ply = 428;
  shadowEllipse(ctx, plx, ply + 24, 66, 7, 0.4);
  const pg = grad(ctx, plx - 64, ply - 20, plx + 64, ply + 20, [[0, '#d8b968'], [0.5, '#b08d3e'], [1, '#7d6125']]);
  ctx.fillStyle = pg; rr(ctx, plx - 64, ply - 20, 128, 40, 7); ctx.fill();
  ctx.strokeStyle = '#4c3a12'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(76,58,18,0.75)'; ctx.lineWidth = 1.4;
  rr(ctx, plx - 57, ply - 14, 114, 28, 5); ctx.stroke();
  txt(ctx, 'FOG BELL', plx, ply + 1, 23, '#3a2a0c', 'center', true);
  rivets(ctx, plx - 54, ply - 12, 108, 24, 2, '#5e4716');
  if (rung) {
    // sound arcs
    ctx.strokeStyle = 'rgba(255,220,160,0.5)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const rr2 = 96 + i * 30 + Math.sin(t * 5.2) * 6;
      ctx.globalAlpha = 0.55 - i * 0.16;
      ctx.beginPath(); ctx.arc(px, py + 96, rr2, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py + 96, rr2, Math.PI * -0.55, Math.PI * -0.15); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

// --------------------------------------------------------------- pedestal
function drawPedestal(ctx, F, t) {
  const cx = 640;
  shadowEllipse(ctx, cx, 602, 150, 15, 0.5);
  // cast-iron column with fluted waist
  const g = grad(ctx, cx - 92, 0, cx + 92, 0, [[0, '#1e2a30'], [0.32, '#3d4f57'], [0.58, '#2c3a42'], [1, '#121c22']]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 96, 596); ctx.lineTo(cx - 72, 470); ctx.lineTo(cx + 72, 470); ctx.lineTo(cx + 96, 596);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(6,12,16,0.85)'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(200,228,238,0.13)'; ctx.lineWidth = 3;
  for (const off of [-52, -26, 0, 26, 52]) {
    ctx.beginPath();
    ctx.moveTo(cx + off * 0.78, 476); ctx.lineTo(cx + off, 590); ctx.stroke();
  }
  // base flange + bolts, top table
  ctx.fillStyle = '#232f37'; rr(ctx, cx - 112, 588, 224, 17, 6); ctx.fill();
  ctx.strokeStyle = '#0e161c'; ctx.lineWidth = 2.2; ctx.stroke();
  rivets(ctx, cx - 96, 596, 192, 0, 7, '#7d8b92');
  ctx.fillStyle = grad(ctx, cx - 104, 448, cx + 104, 472, [[0, '#4a5f6a'], [1, '#232f37']]);
  rr(ctx, cx - 104, 448, 208, 24, 7); ctx.fill();
  ctx.strokeStyle = '#0e161c'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,230,190,0.20)'; ctx.fillRect(cx - 104, 448, 208, 4);
  txt(ctx, 'CHANCE BROS · BIRMINGHAM', cx, 461, 11, 'rgba(240,230,205,0.85)', 'center', true);

  // open gear bay in the column front
  const bx = cx - 58, by = 486, bw = 116, bh = 92;
  ctx.fillStyle = '#0a1218'; rr(ctx, bx, by, bw, bh, 9); ctx.fill();
  ctx.strokeStyle = C.brassDark; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.save();
  rr(ctx, bx, by, bw, bh, 9); ctx.clip();
  glow(ctx, cx, by + 46, 86, '255,190,100', F.lampLit ? 0.34 : 0.14);
  if (F.gearIn) {
    const spin = F.lampLit ? t * 0.42 : t * 0.05;
    gear(ctx, cx - 24, by + 46, 33, spin);
    gear(ctx, cx + 30, by + 30, 21, -spin * 1.57 + 0.3);
    gear(ctx, cx + 26, by + 68, 16, -spin * 2.06);
  } else {
    // empty axle stubs — the missing gear is obvious
    for (const [ax, ay, ar] of [[cx - 24, by + 46, 33], [cx + 30, by + 30, 21], [cx + 26, by + 68, 16]]) {
      ctx.strokeStyle = 'rgba(150,170,180,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#59636c'; ctx.beginPath(); ctx.arc(ax, ay, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#232a31'; ctx.beginPath(); ctx.arc(ax, ay, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    txt(ctx, 'GEAR MISSING', cx, by + bh - 13, 10.5, '#e8a37a', 'center', true);
  }
  ctx.restore();
  rivets(ctx, bx + 10, by + 10, bw - 20, bh - 20, 2, C.brass);

  // crank handle on the right flank (or its empty socket)
  const kx = cx + 96, ky = 524;
  ctx.fillStyle = '#39464f'; ctx.beginPath(); ctx.arc(kx - 8, ky, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#141c22'; ctx.lineWidth = 2.2; ctx.stroke();
  if (F.crankIn) {
    const a = F.lampLit ? t * 0.42 : -0.7;
    const hx = kx + 34 + Math.cos(a) * 6, hy = ky + Math.sin(a) * 40;
    ctx.strokeStyle = '#59636c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(kx - 6, ky); ctx.lineTo(kx + 34, ky); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(kx + 34, ky); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = grad(ctx, hx, hy - 10, hx, hy + 10, [[0, '#a8835c'], [1, '#6b4a2f']]);
    rr(ctx, hx - 6, hy - 11, 34, 22, 10); ctx.fill();
    ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(kx + 34, ky, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#0a1218';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const px2 = kx - 8 + Math.cos(a) * 8, py2 = ky + Math.sin(a) * 8;
      i === 0 ? ctx.moveTo(px2, py2) : ctx.lineTo(px2, py2);
    }
    ctx.closePath(); ctx.fill();
    txt(ctx, 'CRANK?', kx + 26, ky + 30, 10.5, '#e8a37a', 'center', true);
  }
  // winding-weight cable dropping through the floor slot
  ctx.strokeStyle = '#39424b'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(cx - 84, 500); ctx.lineTo(cx - 84, 596); ctx.stroke();
  ctx.fillStyle = '#2a343b'; rr(ctx, cx - 98, 540, 28, 44, 7); ctx.fill();
  ctx.strokeStyle = '#121c22'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, 'WT', cx - 84, 563, 10, C.paperDark, 'center', true);
}

// -------------------------------------------------------------------- lens
function drawLens(ctx, F, t) {
  const cx = 640, cy = 298, R = 152;
  const lit = !!F.lampLit, clean = !!F.lensClean;
  // support ring + rollers on the table
  ctx.fillStyle = '#232f37'; rr(ctx, cx - 118, cy + R - 8, 236, 20, 7); ctx.fill();
  ctx.strokeStyle = '#0e161c'; ctx.lineWidth = 2.4; ctx.stroke();
  for (const off of [-88, -30, 30, 88]) {
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(cx + off, cy + R + 14, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1e0c'; ctx.beginPath(); ctx.arc(cx + off, cy + R + 14, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  // brass frame uprights + crown
  for (const sgn of [-1, 1]) {
    ctx.fillStyle = grad(ctx, cx + sgn * R - 9, 0, cx + sgn * R + 9, 0, [[0, C.brassDark], [0.5, C.brassLight], [1, C.brassDark]]);
    rr(ctx, cx + sgn * (R + 2) - 9, cy - R + 26, 18, R * 2 - 40, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(cx + sgn * (R + 2), cy - R + 18, 11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = grad(ctx, cx - R, cy - R - 26, cx + R, cy - R, [[0, C.brassDark], [0.5, C.brassLight], [1, C.brassDark]]);
  ctx.beginPath();
  ctx.moveTo(cx - R - 12, cy - R + 34);
  ctx.quadraticCurveTo(cx, cy - R - 44, cx + R + 12, cy - R + 34);
  ctx.quadraticCurveTo(cx, cy - R + 2, cx - R - 12, cy - R + 34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 2.2; ctx.stroke();
  // vent chimney on the crown
  ctx.fillStyle = C.brassDark; rr(ctx, cx - 17, cy - R - 52, 34, 30, 6); ctx.fill();
  ctx.fillStyle = '#2a1e0c'; rr(ctx, cx - 21, cy - R - 60, 42, 11, 5); ctx.fill();
  if (lit) {
    ctx.fillStyle = 'rgba(220,232,238,0.28)';
    for (let i = 0; i < 4; i++) {
      const sy = cy - R - 70 - i * 15 - ((t * 22 + i * 13) % 14);
      ctx.beginPath(); ctx.ellipse(cx + Math.sin(t * 2 + i * 1.8) * 7, sy, 9 + i * 4, 5.4 + i * 1.8, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---- the optic itself ----
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  // glass body
  const bodyG = radial(ctx, cx, cy, 10, R, lit
    ? [[0, '#fff3cf'], [0.35, '#ffd98f'], [0.72, '#c98f3e'], [1, '#6e4a1a']]
    : clean
      ? [[0, '#7fa8b4'], [0.45, '#4e7d8c'], [0.8, '#2c5566'], [1, '#17323f']]
      : [[0, '#5e6a5e'], [0.45, '#43524a'], [0.8, '#2a3833'], [1, '#16211d']]);
  ctx.fillStyle = bodyG; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // concentric Fresnel prism rings with facet shading
  const rings = 9;
  for (let i = rings; i >= 1; i--) {
    const rOut = (i / rings) * R;
    const rIn = ((i - 1) / rings) * R;
    const seg = 28;
    for (let sIdx = 0; sIdx < seg; sIdx++) {
      const a0 = (sIdx / seg) * Math.PI * 2;
      const a1 = ((sIdx + 1) / seg) * Math.PI * 2;
      // facet brightness: brightest toward the rotating beam axis / lamp
      const beamA = lit ? Math.cos(a0 - t * 0.42) : Math.cos(a0 + 2.2) * 0.5;
      const base = lit ? 0.30 + 0.55 * Math.max(0, beamA) : 0.10 + 0.16 * Math.max(0, beamA);
      ctx.fillStyle = lit
        ? `rgba(255,240,200,${base})`
        : `rgba(205,235,240,${base * (clean ? 1 : 0.55)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, rOut, a0, a1);
      ctx.arc(cx, cy, rIn, a1, a0, true);
      ctx.closePath(); ctx.fill();
    }
    // prism step edge
    ctx.strokeStyle = lit ? 'rgba(122,84,26,0.75)' : 'rgba(10,24,30,0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(cx, cy, rOut, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = lit ? 'rgba(255,250,228,0.65)' : 'rgba(220,242,248,0.35)';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(cx, cy, rOut - 3, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
  }
  // vertical panel seams (the optic is built of curved panels)
  ctx.strokeStyle = lit ? 'rgba(110,74,22,0.7)' : 'rgba(10,24,30,0.6)';
  ctx.lineWidth = 3;
  for (const off of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.moveTo(cx + off * R, cy - Math.sqrt(Math.max(0, R * R - (off * R) ** 2)));
    ctx.quadraticCurveTo(cx + off * R * 1.12, cy, cx + off * R, cy + Math.sqrt(Math.max(0, R * R - (off * R) ** 2)));
    ctx.stroke();
  }
  // horizontal brass bands across the optic
  for (const off of [-0.52, 0.52]) {
    const bw = Math.sqrt(Math.max(0, R * R - (off * R) ** 2));
    ctx.fillStyle = grad(ctx, cx - bw, 0, cx + bw, 0, [[0, C.brassDark], [0.5, C.brassLight], [1, C.brassDark]]);
    ctx.fillRect(cx - bw, cy + off * R - 6, bw * 2, 12);
    rivets(ctx, cx - bw + 18, cy + off * R, bw * 2 - 36, 0, 7, '#5e4716');
  }

  // central burner: mantle + flame when lit, cold wick otherwise
  if (lit) {
    glow(ctx, cx, cy, 150, '255,225,165', 0.85 * flicker(t, 31));
    flame(ctx, cx, cy + 26, 2.5, t, 31);
    ctx.fillStyle = 'rgba(255,252,238,0.95)';
    ctx.beginPath(); ctx.ellipse(cx, cy - 4, 21, 40, 0, 0, Math.PI * 2); ctx.fill();
    glow(ctx, cx, cy - 4, 84, '255,246,215', 0.95);
  } else {
    // burner pot + unlit wick + mantle ghost
    ctx.fillStyle = 'rgba(232,238,240,0.30)';
    ctx.beginPath(); ctx.ellipse(cx, cy - 10, 19, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(220,238,244,0.5)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#2c2416';
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 6, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = grad(ctx, cx - 30, cy + 24, cx + 30, cy + 58, [[0, C.brassLight], [1, C.brassDark]]);
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy + 58); ctx.lineTo(cx - 20, cy + 26); ctx.lineTo(cx + 20, cy + 26); ctx.lineTo(cx + 30, cy + 58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(cx + 30, cy + 42, 7, 0, Math.PI * 2); ctx.fill();

  if (!clean) {
    // soot + salt grime smeared over the glass — clearly needs cleaning
    const rg = rng(191);
    for (let i = 0; i < 46; i++) {
      const a = rg() * Math.PI * 2, rr3 = Math.sqrt(rg()) * (R - 14);
      const gx = cx + Math.cos(a) * rr3, gy = cy + Math.sin(a) * rr3;
      ctx.fillStyle = rg() > 0.42
        ? `rgba(38,32,22,${0.14 + rg() * 0.3})`
        : `rgba(196,205,190,${0.10 + rg() * 0.2})`;
      ctx.beginPath(); ctx.ellipse(gx, gy, 12 + rg() * 42, 7 + rg() * 24, rg() * 3, 0, Math.PI * 2); ctx.fill();
    }
    // drip streaks of grime
    for (let i = 0; i < 12; i++) {
      const sx = cx - R + 26 + rg() * (R * 2 - 52);
      const sy = cy - R + 30 + rg() * 90;
      ctx.fillStyle = `rgba(40,34,24,${0.2 + rg() * 0.24})`;
      ctx.fillRect(sx, sy, 4 + rg() * 6, 60 + rg() * 130);
    }
    // one wiped arc where a hand has tested the glass
    ctx.strokeStyle = 'rgba(215,240,246,0.5)'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.62, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
  } else if (!lit) {
    // clean glass sparkle
    ctx.strokeStyle = 'rgba(240,252,255,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.8, Math.PI * 1.05, Math.PI * 1.34); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.58, Math.PI * 1.12, Math.PI * 1.3); ctx.stroke();
    for (const [sx, sy] of [[cx - 88, cy - 96], [cx + 104, cy - 60], [cx - 116, cy + 40]]) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx - 9, sy); ctx.lineTo(sx + 9, sy);
      ctx.moveTo(sx, sy - 9); ctx.lineTo(sx, sy + 9);
      ctx.stroke();
    }
  }
  // outer glass reflection
  ctx.fillStyle = 'rgba(220,242,250,0.10)';
  ctx.beginPath();
  ctx.moveTo(cx - R + 26, cy + R - 30);
  ctx.quadraticCurveTo(cx - R + 70, cy - R + 40, cx - 30, cy - R + 16);
  ctx.quadraticCurveTo(cx - R + 96, cy - 20, cx - R + 74, cy + R - 44);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // outer brass rim + bolts
  ctx.strokeStyle = grad(ctx, cx - R, cy - R, cx + R, cy + R, [[0, C.brassLight], [0.5, C.brass], [1, C.brassDark]]);
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,40,5,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, R + 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R - 2, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.fillStyle = C.brassDark;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (R + 4), cy + Math.sin(a) * (R + 4), 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,215,0.65)';
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (R + 4) - 1.4, cy + Math.sin(a) * (R + 4) - 1.4, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  if (lit) glow(ctx, cx, cy, R + 90, '255,220,155', 0.4 * flicker(t, 31));
}
