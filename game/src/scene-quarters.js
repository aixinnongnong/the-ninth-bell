// scene-quarters.js — the keeper's quarters: warm lamplight vs the storm.
import {
  C, rr, grad, radial, rng, flicker, shadowEllipse, glow, woodPlanks,
  stoneWall, rainStreaks, padlock, dialWheel, rivets, vignette,
  grainSpeckle, txt, shade, flame, clamp,
} from './draw-helpers.js';

export const HOTSPOTS = [
  { id: 'window',    x: 60,   y: 84,  w: 250, h: 292, label: 'Storm window' },
  { id: 'bed',       x: 30,   y: 452, w: 322, h: 150, label: 'Keeper\u2019s bed' },
  { id: 'shelf',     x: 356,  y: 176, w: 158, h: 92,  label: 'Shelf' },
  { id: 'stove',     x: 366,  y: 292, w: 108, h: 248, label: 'Iron stove' },
  { id: 'clock',     x: 502,  y: 76,  w: 112, h: 196, label: 'Wall clock' },
  { id: 'painting',  x: 640,  y: 90,  w: 192, h: 146, label: 'Painting of gulls' },
  { id: 'plaque',    x: 638,  y: 250, w: 196, h: 48,  label: 'Brass plaque' },
  { id: 'chart',     x: 700,  y: 312, w: 112, h: 96,  label: 'Tide chart' },
  { id: 'washstand', x: 480,  y: 422, w: 90,  h: 150, label: 'Washstand' },
  { id: 'desk',      x: 560,  y: 392, w: 304, h: 184, label: 'Writing desk' },
  { id: 'wardrobe',  x: 872,  y: 116, w: 142, h: 408, label: 'Wardrobe' },
  { id: 'stairsUp',  x: 1024, y: 66,  w: 238, h: 478, label: 'Stairs to the lamp' },
  { id: 'rug',       x: 398,  y: 544, w: 404, h: 88,  label: 'Worn rug' },
  { id: 'grate',     x: 826,  y: 546, w: 146, h: 84,  label: 'Floor grate' },
];

export function hotspotVisible(S, id) { return true; }

export function draw(ctx, S, t) {
  const F = S.flags || {};
  const items = S.items || [];

  // ---- shell: stone back wall, side shading, floor in perspective ----
  stoneWall(ctx, 0, 44, 1280, 436, 21, '#54626b');
  ctx.fillStyle = grad(ctx, 0, 44, 0, 480, [[0, 'rgba(6,14,22,0.55)'], [0.5, 'rgba(6,14,22,0.08)'], [1, 'rgba(6,14,22,0.28)']]);
  ctx.fillRect(0, 44, 1280, 436);
  // skirting
  ctx.fillStyle = C.woodDark; ctx.fillRect(0, 462, 1280, 18);
  ctx.fillStyle = 'rgba(255,220,170,0.12)'; ctx.fillRect(0, 462, 1280, 3);

  // floorboards converging to a vanishing point
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 480, 1280, 160); ctx.clip();
  ctx.fillStyle = '#4e3620'; ctx.fillRect(0, 480, 1280, 160);
  const randF = rng(31);
  for (let i = -8; i <= 24; i++) {
    const bx = i * 72 - 60, tx = 640 + (bx - 640) * 0.42;
    ctx.fillStyle = shade(C.wood, 0.78 + randF() * 0.4);
    ctx.beginPath();
    ctx.moveTo(tx, 480); ctx.lineTo(tx + 30, 480);
    ctx.lineTo(bx + 70, 640); ctx.lineTo(bx, 640); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(18,10,4,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(30,18,8,0.28)'; ctx.lineWidth = 1;
    for (let k = 0; k < 3; k++) {
      const gx = bx + 12 + randF() * 46, gtx = 640 + (gx - 640) * 0.42;
      ctx.beginPath(); ctx.moveTo(gtx, 482); ctx.lineTo(gx, 640); ctx.stroke();
    }
  }
  for (const [yy, a] of [[512, 0.35], [552, 0.45], [600, 0.55]]) {
    ctx.fillStyle = `rgba(15,8,3,${a})`; ctx.fillRect(0, yy, 1280, 3);
  }
  const pool = radial(ctx, 700, 540, 40, 620, [[0, 'rgba(255,180,90,0.20)'], [1, 'rgba(255,180,90,0)']]);
  ctx.fillStyle = pool; ctx.fillRect(0, 480, 1280, 160);
  ctx.restore();

  drawWindow(ctx, t);
  drawShelf(ctx, S, t);
  drawStove(ctx, t);
  drawClock(ctx, t);
  drawPainting(ctx);
  drawPlaque(ctx);
  drawChart(ctx);
  drawBed(ctx, F, t);
  drawWashstand(ctx);
  drawWardrobe(ctx, F);
  drawStairs(ctx, F, t);
  drawRug(ctx, F);
  drawGrate(ctx, F);
  drawDesk(ctx, F, t);

  // hanging storm lantern from a ceiling beam (extra warm source, left)
  ctx.fillStyle = C.woodDark; ctx.fillRect(0, 44, 1280, 16);
  ctx.fillStyle = 'rgba(255,220,170,0.10)'; ctx.fillRect(0, 58, 1280, 3);
  for (const bx of [210, 640, 1070]) { ctx.fillStyle = '#3a2817'; ctx.fillRect(bx, 44, 26, 34); }

  // overall warm wash from the desk lamp + cool wash from window
  glow(ctx, 790, 400, 460, '255,175,85', 0.16 * flicker(t, 2));
  glow(ctx, 185, 230, 330, '110,170,210', 0.10);
  vignette(ctx, 0.4);
  grainSpeckle(ctx, 41, 420, 0.045);
}

// ---------------------------------------------------------------- window
function drawWindow(ctx, t) {
  const x = 72, y = 96, w = 226, h = 268;
  shadowEllipse(ctx, x + w / 2, y + h + 14, w / 2 + 16, 12, 0.3);
  // arched stone reveal
  ctx.fillStyle = '#39464f';
  rr(ctx, x - 14, y - 16, w + 28, h + 30, 18); ctx.fill();
  ctx.fillStyle = 'rgba(255,235,200,0.08)';
  rr(ctx, x - 14, y - 16, w + 28, 10, 8); ctx.fill();

  ctx.save();
  rr(ctx, x, y, w, h, 8); ctx.clip();
  // storm sky + sea
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#0d2438'], [0.52, '#1b4258'], [0.56, '#12334a'], [1, '#0a2236']]);
  ctx.fillRect(x, y, w, h);
  // moon behind cloud
  glow(ctx, x + 168, y + 52, 66, '210,230,245', 0.5);
  ctx.fillStyle = '#e6eef2';
  ctx.beginPath(); ctx.arc(x + 168, y + 52, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,180,195,0.5)';
  ctx.beginPath(); ctx.arc(x + 161, y + 47, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 176, y + 59, 3, 0, Math.PI * 2); ctx.fill();
  // scudding cloud bands
  ctx.fillStyle = 'rgba(10,24,38,0.75)';
  for (let i = 0; i < 4; i++) {
    const cy = y + 26 + i * 34;
    const off = ((t * (9 + i * 4) + i * 130) % (w + 220)) - 110;
    ctx.beginPath();
    ctx.ellipse(x + off, cy, 95, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(x + off + 55, cy + 7, 70, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // distant headland + tiny far light
  ctx.fillStyle = '#0a1e2e';
  ctx.beginPath();
  ctx.moveTo(x, y + 158); ctx.lineTo(x + 74, y + 138); ctx.lineTo(x + 128, y + 156);
  ctx.lineTo(x + w, y + 148); ctx.lineTo(x + w, y + 168); ctx.lineTo(x, y + 168); ctx.closePath(); ctx.fill();
  glow(ctx, x + 60, y + 140, 16, '255,210,130', 0.8);
  ctx.fillStyle = '#ffe2a8'; ctx.fillRect(x + 58, y + 138, 4, 4);
  // sea: layered wave strokes + whitecaps, animated
  const rand = rng(77);
  for (let i = 0; i < 46; i++) {
    const wy = y + 166 + rand() * 96;
    const wx = x + rand() * w;
    const wl = 14 + rand() * 42 * (0.5 + (wy - y) / h);
    const ph = Math.sin(t * 2.2 + i * 1.7) * 5;
    ctx.strokeStyle = `rgba(170,215,225,${0.16 + rand() * 0.4})`;
    ctx.lineWidth = 1.6 + (wy - y) / h * 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx + ph, wy);
    ctx.quadraticCurveTo(wx + ph + wl / 2, wy - 4, wx + ph + wl, wy);
    ctx.stroke();
  }
  // moon glitter path
  for (let i = 0; i < 22; i++) {
    const gy = y + 170 + i * 4.6;
    const gw = 8 + i * 1.5 + Math.sin(t * 3 + i * 2.4) * 6;
    ctx.fillStyle = `rgba(220,238,248,${0.30 - i * 0.01})`;
    ctx.fillRect(x + 168 - gw / 2, gy, gw, 2);
  }
  // occasional lightning: brief double-flash every ~9s
  const cyc = t % 9;
  const flash = (cyc < 0.09 || (cyc > 0.16 && cyc < 0.3)) ? 0.55 : 0;
  if (flash) { ctx.fillStyle = `rgba(215,232,255,${flash})`; ctx.fillRect(x, y, w, h); }
  rainStreaks(ctx, t, x, y, w, h, 85, 0.55);
  // droplets crawling on glass
  const rd = rng(55);
  ctx.fillStyle = 'rgba(200,228,240,0.55)';
  for (let i = 0; i < 40; i++) {
    const dx = x + rd() * w;
    const dy = y + ((rd() * h + t * (6 + rd() * 14)) % h);
    ctx.beginPath(); ctx.ellipse(dx, dy, 1.8, 2.8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // warm reflection of the room lamp in the glass
  glow(ctx, x + 196, y + 218, 52, '255,180,90', 0.35 * flicker(t, 2));
  ctx.restore();

  // frame + muntins
  ctx.strokeStyle = C.woodDark; ctx.lineWidth = 10;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.strokeStyle = '#5a3f26'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 3); ctx.lineTo(x + w, y + h / 3);
  ctx.moveTo(x, y + (2 * h) / 3); ctx.lineTo(x + w, y + (2 * h) / 3);
  ctx.stroke();
  ctx.fillStyle = C.brass;
  ctx.beginPath(); ctx.arc(x + w / 2 + 12, y + h / 2, 5, 0, Math.PI * 2); ctx.fill();
  // sill with a mug + spectacles
  ctx.fillStyle = C.wood; ctx.fillRect(x - 18, y + h + 8, w + 36, 12);
  ctx.fillStyle = 'rgba(255,220,170,0.14)'; ctx.fillRect(x - 18, y + h + 8, w + 36, 3);
  ctx.fillStyle = C.red; rr(ctx, x + 26, y + h - 16, 24, 24, 4); ctx.fill();
  ctx.strokeStyle = C.red; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 54, y + h - 4, 7, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = 'rgba(60,30,18,0.9)'; ctx.fillRect(x + 28, y + h - 14, 20, 4);
  // steam curls
  ctx.strokeStyle = 'rgba(240,245,250,0.5)'; ctx.lineWidth = 2;
  for (const sx of [x + 33, x + 43]) {
    ctx.beginPath();
    ctx.moveTo(sx, y + h - 20);
    ctx.bezierCurveTo(sx - 4, y + h - 32, sx + 5, y + h - 40, sx + Math.sin(t * 2 + sx) * 3, y + h - 52);
    ctx.stroke();
  }
  // curtains, tied back
  for (const side of [0, 1]) {
    const cx = side ? x + w + 2 : x - 2;
    const dir = side ? 1 : -1;
    ctx.fillStyle = grad(ctx, cx, y, cx + dir * 34, y, [[0, '#5e2f2f'], [1, '#3c1e1e']]);
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.bezierCurveTo(cx + dir * 36, y + 60, cx + dir * 8, y + 150, cx + dir * 26, y + 196);
    ctx.bezierCurveTo(cx + dir * 12, y + 240, cx + dir * 30, y + h - 6, cx, y + h + 4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * i * 7, y);
      ctx.bezierCurveTo(cx + dir * (i * 7 + 8), y + 110, cx + dir * i * 5, y + 200, cx + dir * i * 7, y + h);
      ctx.stroke();
    }
    ctx.fillStyle = C.brass; ctx.fillRect(cx + (dir > 0 ? 2 : -16), y + 188, 16, 7);
  }
  ctx.fillStyle = C.brassDark; ctx.fillRect(x - 26, y - 24, w + 52, 6);
  for (const fx of [x - 30, x + w + 30]) {
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.arc(fx, y - 21, 7, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------------------------------------------------------------- shelf
function drawShelf(ctx, S, t) {
  const x = 364, y = 248;
  shadowEllipse(ctx, x + 73, y + 22, 86, 8, 0.3);
  woodPlanks(ctx, x, y, 146, 12, C.wood, false, 12, 13);
  ctx.fillStyle = 'rgba(255,220,170,0.16)'; ctx.fillRect(x, y, 146, 3);
  for (const bx of [x + 12, x + 122]) {
    ctx.fillStyle = C.iron;
    ctx.beginPath(); ctx.moveTo(bx, y + 12); ctx.lineTo(bx + 10, y + 12); ctx.lineTo(bx, y + 34); ctx.closePath(); ctx.fill();
  }
  // storm lantern (gone once taken)
  const taken = (S.items || []).includes('lantern') || (S.flags && S.flags.lanternTaken);
  if (!taken) {
    const lx = x + 34, ly = y;
    glow(ctx, lx, ly - 34, 74, '255,185,90', 0.4 * flicker(t, 5));
    ctx.strokeStyle = C.ironLight; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(lx, ly - 66, 11, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = C.iron;
    ctx.beginPath(); ctx.moveTo(lx - 15, ly - 52); ctx.lineTo(lx + 15, ly - 52); ctx.lineTo(lx + 9, ly - 64); ctx.lineTo(lx - 9, ly - 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,140,0.30)';
    rr(ctx, lx - 14, ly - 52, 28, 40, 5); ctx.fill();
    flame(ctx, lx, ly - 22, 0.72, t, 5);
    ctx.strokeStyle = C.iron; ctx.lineWidth = 3;
    rr(ctx, lx - 14, ly - 52, 28, 40, 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx, ly - 52); ctx.lineTo(lx, ly - 12); ctx.stroke();
    ctx.fillStyle = C.iron; rr(ctx, lx - 17, ly - 12, 34, 12, 3); ctx.fill();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(lx + 11, ly - 6, 4, 0, Math.PI * 2); ctx.fill();
  }
  // flare tube + match tin + small books
  ctx.save(); ctx.translate(x + 78, y - 4); ctx.rotate(-0.06);
  ctx.fillStyle = C.red; rr(ctx, -7, -46, 14, 46, 4); ctx.fill();
  ctx.fillStyle = C.paper; ctx.fillRect(-7, -36, 14, 16);
  txt(ctx, 'FLARE', 0, -28, 7.5, C.red, 'center', true);
  ctx.fillStyle = C.brassDark; ctx.fillRect(-7, -50, 14, 6);
  ctx.restore();
  ctx.fillStyle = C.teal; rr(ctx, x + 96, y - 24, 30, 24, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
  rr(ctx, x + 96, y - 24, 30, 24, 3); ctx.stroke();
  txt(ctx, 'MATCHES', x + 111, y - 12, 7, C.cream, 'center', true);
  const bookCols = ['#6e3434', '#2e4a5e', '#4a5e2e'];
  bookCols.forEach((c, i) => {
    ctx.fillStyle = c; ctx.fillRect(x + 130 + i * 0, y - 40 + i * 0, 0, 0); // spacer (kept minimal)
  });
  // rope coil hanging beside shelf
  ctx.strokeStyle = '#a8895c'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(x + 138, y + 44 + i * 3, 15 - i * 3, 24 - i * 3, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// ---------------------------------------------------------------- stove
function drawStove(ctx, t) {
  const x = 420, baseY = 540;
  shadowEllipse(ctx, x, baseY + 4, 62, 11, 0.45);
  // flue pipe up to ceiling with elbow
  ctx.fillStyle = grad(ctx, x - 13, 0, x + 13, 0, [[0, '#1c2126'], [0.4, '#454e57'], [1, '#171c20']]);
  ctx.fillRect(x - 13, 62, 26, 300);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x - 8, 62, 5, 300);
  for (const py of [120, 210, 300]) {
    ctx.fillStyle = '#12171b'; ctx.fillRect(x - 16, py, 32, 9);
    rivets(ctx, x - 11, py + 4.5, 22, 0, 3, '#6a757e');
  }
  // body
  const g = grad(ctx, x - 52, 0, x + 52, 0, [[0, '#22282e'], [0.38, '#49525b'], [0.62, '#333b43'], [1, '#171d22']]);
  ctx.fillStyle = g;
  rr(ctx, x - 52, 362, 104, 158, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#1a2025'; rr(ctx, x - 58, 350, 116, 18, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.12)'; ctx.fillRect(x - 58, 350, 116, 3);
  // kettle on top, steaming
  ctx.fillStyle = '#39424b';
  ctx.beginPath(); ctx.ellipse(x - 24, 338, 24, 15, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 48, 338, 48, 12);
  ctx.strokeStyle = '#39424b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 46, 340); ctx.lineTo(x - 60, 328); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 24, 330, 15, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,245,250,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 60, 324);
  ctx.bezierCurveTo(x - 66, 310, x - 54, 302, x - 60 + Math.sin(t * 2.6) * 4, 288);
  ctx.stroke();
  // fire door with ember glow behind grille
  const eg = 0.75 + flicker(t, 9) * 0.45;
  glow(ctx, x, 442, 86, '255,120,45', 0.34 * eg);
  ctx.fillStyle = '#14181d'; rr(ctx, x - 36, 398, 72, 88, 10); ctx.fill();
  ctx.strokeStyle = '#59636c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  rr(ctx, x - 29, 406, 58, 62, 8); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 406, 0, 468, [[0, '#2a0f04'], [0.6, '#6e2408'], [1, '#a83c0c']]);
  ctx.fillRect(x - 29, 406, 58, 62);
  // coals
  const rc = rng(23);
  for (let i = 0; i < 26; i++) {
    const cx = x - 26 + rc() * 52, cy = 440 + rc() * 26;
    const heat = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.1);
    ctx.fillStyle = heat > 0.72 ? '#ffb03c' : heat > 0.45 ? '#e25822' : '#571f08';
    ctx.beginPath(); ctx.arc(cx, cy, 3 + rc() * 4.5, 0, Math.PI * 2); ctx.fill();
  }
  flame(ctx, x - 12, 452, 0.85, t, 9);
  flame(ctx, x + 13, 456, 0.65, t, 13);
  ctx.restore();
  ctx.strokeStyle = '#0c0f12'; ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 13, 406); ctx.lineTo(x + i * 13, 468); ctx.stroke();
  }
  ctx.fillStyle = C.brass;
  ctx.beginPath(); ctx.arc(x + 30, 442, 5, 0, Math.PI * 2); ctx.fill();
  // ash lip + legs + log basket
  ctx.fillStyle = '#20262c'; rr(ctx, x - 44, 492, 88, 14, 5); ctx.fill();
  ctx.fillStyle = '#14181d';
  for (const lx of [x - 40, x + 28]) ctx.fillRect(lx, 506, 12, 34);
  ctx.strokeStyle = '#7a5c38'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 56, 512); ctx.lineTo(x + 66, 540); ctx.lineTo(x + 104, 540); ctx.lineTo(x + 110, 512); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.translate(x + 74 + i * 12, 518 - (i % 2) * 7); ctx.rotate(-0.5 + i * 0.35);
    ctx.fillStyle = C.wood; rr(ctx, -6, -22, 12, 34, 5); ctx.fill();
    ctx.fillStyle = C.woodPale; ctx.beginPath(); ctx.ellipse(0, -22, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- clock
function drawClock(ctx, t) {
  const x = 558, y = 132, r = 48;
  shadowEllipse(ctx, x, 278, 52, 8, 0.3);
  // case
  woodPlanks(ctx, x - 46, y - 54, 92, 196, '#4e3620', true, 30, 17);
  ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 3;
  rr(ctx, x - 46, y - 54, 92, 196, 10); ctx.stroke();
  ctx.fillStyle = '#3a2817';
  ctx.beginPath(); ctx.moveTo(x - 52, y - 54); ctx.lineTo(x, y - 78); ctx.lineTo(x + 52, y - 54); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(x, y - 80, 6, 0, Math.PI * 2); ctx.fill();
  // face
  ctx.fillStyle = grad(ctx, x, y - r, x, y + r, [[0, '#f2e7cb'], [1, '#d9c69c']]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.brassDark; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,65,30,0.55)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y, r - 9, 0, Math.PI * 2); ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    txt(ctx, n, x + Math.cos(a) * (r - 17), y + Math.sin(a) * (r - 17), n.length > 2 ? 10.5 : 13, '#3a2c16', 'center', true);
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    ctx.strokeStyle = '#3a2c16'; ctx.lineWidth = big ? 2.4 : 1;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
    ctx.lineTo(x + Math.cos(a) * (r - (big ? 10 : 7)), y + Math.sin(a) * (r - (big ? 10 : 7)));
    ctx.stroke();
  }
  // hands stopped at 7:42 — a clue, drawn bold
  const hand = (ang, len, wdt) => {
    ctx.strokeStyle = '#241a0c'; ctx.lineWidth = wdt; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(ang) * 8, y - Math.sin(ang) * 8);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  };
  hand(((7 + 42 / 60) / 12) * Math.PI * 2 - Math.PI / 2, 25, 6);
  hand((42 / 60) * Math.PI * 2 - Math.PI / 2, 38, 4.2);
  ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  txt(ctx, 'J. SMITH · LONDON', x, y + 24, 8, '#6a5228', 'center', true);
  // pendulum window (still swinging, faintly)
  ctx.fillStyle = 'rgba(14,24,32,0.88)';
  rr(ctx, x - 30, y + 58, 60, 76, 8); ctx.fill();
  ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 3; ctx.stroke();
  const swing = Math.sin(t * 2.4) * 0.34;
  const px = x + Math.sin(swing) * 52, py = y + 62 + Math.cos(swing) * 52;
  ctx.strokeStyle = C.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y + 60); ctx.lineTo(px, py); ctx.stroke();
  const bg = radial(ctx, px - 4, py - 4, 2, 15, [[0, C.brassLight], [1, C.brassDark]]);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(200,230,240,0.13)';
  ctx.beginPath(); ctx.moveTo(x - 26, y + 132); ctx.lineTo(x - 6, y + 62); ctx.lineTo(x + 8, y + 62); ctx.lineTo(x - 12, y + 132); ctx.closePath(); ctx.fill();
}

// ------------------------------------------------------------- painting
function drawPainting(ctx) {
  const x = 652, y = 102, w = 168, h = 122;
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2, 8, 0.3);
  ctx.fillStyle = grad(ctx, x, y, x + w, y + h, [[0, '#8a6d2b'], [0.5, '#c9a84e'], [1, '#7a5f24']]);
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 6); ctx.fill();
  ctx.strokeStyle = '#4c3a12'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#c8b98a'], [0.45, '#8fa8a4'], [0.62, '#4e7d86'], [1, '#2c5566']]);
  ctx.fillRect(x, y, w, h);
  glow(ctx, x + 128, y + 30, 44, '255,225,170', 0.8);
  ctx.fillStyle = '#f4e3b2'; ctx.beginPath(); ctx.arc(x + 128, y + 30, 13, 0, Math.PI * 2); ctx.fill();
  // sea strokes
  const r = rng(61);
  for (let i = 0; i < 30; i++) {
    ctx.strokeStyle = `rgba(235,245,240,${0.18 + r() * 0.4})`;
    ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    const wy = y + 76 + r() * 42, wx = x + r() * w;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 12 + r() * 26, wy); ctx.stroke();
  }
  // rocks + tiny lighthouse in the painting
  ctx.fillStyle = '#33424a';
  ctx.beginPath(); ctx.moveTo(x + 8, y + h); ctx.lineTo(x + 30, y + 78); ctx.lineTo(x + 58, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(x + 28, y + 44, 12, 36);
  ctx.fillStyle = C.red; ctx.fillRect(x + 28, y + 54, 12, 8); ctx.fillRect(x + 28, y + 68, 12, 8);
  ctx.fillStyle = '#22282e'; ctx.fillRect(x + 26, y + 36, 16, 9);
  glow(ctx, x + 34, y + 40, 20, '255,220,150', 0.9);
  // gulls: white bodies, grey wings, orange beaks
  const gull = (gx, gy, s, flap) => {
    ctx.save(); ctx.translate(gx, gy); ctx.scale(s, s);
    ctx.strokeStyle = '#eef2ee'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, flap); ctx.quadraticCurveTo(-6, -6, 0, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, flap - 2); ctx.quadraticCurveTo(6, -7, 0, 0); ctx.stroke();
    ctx.strokeStyle = '#9fb2b8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, flap); ctx.quadraticCurveTo(-6, -4, 0, 1); ctx.stroke();
    ctx.fillStyle = '#f7f5ec';
    ctx.beginPath(); ctx.ellipse(2, 1, 8, 4, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -2, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8862e';
    ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(18, -0.6); ctx.lineTo(12, 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c242a'; ctx.beginPath(); ctx.arc(10, -3, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  gull(x + 74, y + 34, 1.25, -7);
  gull(x + 112, y + 56, 0.95, 3);
  gull(x + 52, y + 62, 0.8, -4);
  gull(x + 142, y + 82, 0.66, 2);
  // craquelure + age darkening at edges
  ctx.fillStyle = 'rgba(70,50,20,0.16)';
  ctx.fillRect(x, y, w, 7); ctx.fillRect(x, y + h - 7, w, 7);
  ctx.restore();
  txt(ctx, '“GULLS OVER THE REEF”', x + w / 2, y + h + 24, 10.5, C.paperDark, 'center', false);
}

// --------------------------------------------------------------- plaque
function drawPlaque(ctx) {
  const x = 646, y = 254, w = 180, h = 40;
  shadowEllipse(ctx, x + w / 2, y + h + 6, w / 2, 6, 0.3);
  const g = grad(ctx, x, y, x, y + h, [[0, '#d8b968'], [0.5, '#b08d3e'], [1, '#7d6125']]);
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = '#4c3a12'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(76,58,18,0.75)'; ctx.lineWidth = 1.4;
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 5); ctx.stroke();
  txt(ctx, 'EST. 1937', x + w / 2, y + h / 2 + 1, 25, '#3a2a0c', 'center', true);
  ctx.fillStyle = 'rgba(255,246,215,0.5)';
  txt(ctx, 'EST. 1937', x + w / 2, y + h / 2 - 1, 25, 'rgba(255,246,215,0.45)', 'center', true);
  rivets(ctx, x + 13, y + 9, w - 26, h - 18, 2, '#5e4716');
}

// ---------------------------------------------------------------- chart
function drawChart(ctx) {
  const x = 706, y = 318, w = 100, h = 86;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.025); ctx.translate(-w / 2, -h / 2);
  shadowEllipse(ctx, w / 2, h + 6, w / 2, 6, 0.3);
  ctx.fillStyle = grad(ctx, 0, 0, 0, h, [[0, '#efe4c6'], [1, '#d8c69c']]);
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#a68d5c'; ctx.lineWidth = 1.5; ctx.strokeRect(0, 0, w, h);
  txt(ctx, 'TIDES', w / 2, 13, 13, '#4a3a20', 'center', true);
  ctx.strokeStyle = 'rgba(74,58,32,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(8, 22); ctx.lineTo(w - 8, 22); ctx.stroke();
  // tide curve
  ctx.strokeStyle = '#2e6b7a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const px = 10 + (i / 40) * (w - 20);
    const py = 52 - Math.sin((i / 40) * Math.PI * 2.2) * 17;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(46,107,122,0.18)';
  ctx.lineTo(w - 10, 74); ctx.lineTo(10, 74); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(74,58,32,0.4)';
  for (const gy of [36, 52, 68]) { ctx.beginPath(); ctx.moveTo(8, gy); ctx.lineTo(w - 8, gy); ctx.stroke(); }
  txt(ctx, 'HW 06:10 · 18:44', w / 2, 80, 9.5, '#4a3a20', 'center', true);
  // red pencil circle on the evening high water
  ctx.strokeStyle = 'rgba(176,58,46,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(w - 26, 38, 15, 10, -0.2, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = C.red;
  ctx.beginPath(); ctx.arc(w / 2, 4, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.arc(w / 2 - 1.4, 2.6, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function glint(ctx, x, y, t, ph = 0) {
  const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.6 + ph));
  ctx.save();
  ctx.strokeStyle = `rgba(255,246,215,${a})`; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  const r = 6 + 4 * a;
  ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ bed
function drawBed(ctx, F, t) {
  const x = 38, y = 468;
  shadowEllipse(ctx, x + 158, 606, 168, 14, 0.45);
  // headboard + footboard
  woodPlanks(ctx, x, y - 8, 26, 140, '#54391f', true, 13, 19);
  ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 2.5;
  rr(ctx, x, y - 8, 26, 140, 8); ctx.stroke();
  ctx.fillStyle = C.brass;
  for (const fy of [y - 14, y + 128]) { ctx.beginPath(); ctx.arc(x + 13, fy, 8, 0, Math.PI * 2); ctx.fill(); }
  woodPlanks(ctx, x + 292, y + 34, 22, 98, '#54391f', true, 11, 20);
  rr(ctx, x + 292, y + 34, 22, 98, 7); ctx.stroke();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(x + 303, y + 28, 7, 0, Math.PI * 2); ctx.fill();
  // mattress + sheet
  ctx.fillStyle = '#ddd2b8'; rr(ctx, x + 22, y + 52, 276, 34, 9); ctx.fill();
  ctx.fillStyle = 'rgba(120,100,70,0.35)'; rr(ctx, x + 22, y + 76, 276, 10, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(120,100,70,0.5)'; ctx.lineWidth = 1.4;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(x + 22 + i * 39, y + 54); ctx.lineTo(x + 22 + i * 39, y + 84); ctx.stroke();
  }
  // a log page peeking out from under the pillow (drawn first, pillow tucks it in)
  if (!F.page2) {
    ctx.save(); ctx.translate(x + 104, y + 66); ctx.rotate(0.32);
    ctx.fillStyle = grad(ctx, 0, -17, 0, 17, [[0, '#f2e7cb'], [1, '#d8c69c']]);
    ctx.fillRect(-24, -17, 48, 34);
    ctx.strokeStyle = 'rgba(90,70,40,0.65)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(-24, -17, 48, 34);
    ctx.strokeStyle = 'rgba(50,60,90,0.65)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-18, 2 + i * 6); ctx.lineTo(12 - i * 6, 2 + i * 6); ctx.stroke();
    }
    ctx.restore();
    glint(ctx, x + 94, y + 79, t, 2.2);
  }
  // pillow, dented
  ctx.fillStyle = grad(ctx, x + 30, y + 22, x + 30, y + 62, [[0, '#f4eedd'], [1, '#cfc0a0']]);
  rr(ctx, x + 30, y + 24, 86, 36, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(130,110,78,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(150,130,95,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 72, y + 42, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
  // woollen blanket with stripes, folded back
  const bg = grad(ctx, 0, y + 44, 0, y + 118, [[0, '#8a4440'], [1, '#5e2c2c']]);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(x + 118, y + 46);
  ctx.bezierCurveTo(x + 190, y + 38, x + 250, y + 50, x + 300, y + 48);
  ctx.lineTo(x + 300, y + 112);
  ctx.bezierCurveTo(x + 230, y + 122, x + 160, y + 110, x + 118, y + 116);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = C.blanketStripe;
  ctx.fillRect(x + 118, y + 92, 186, 7); ctx.fillRect(x + 118, y + 104, 186, 4);
  ctx.fillStyle = 'rgba(244,234,210,0.75)'; ctx.fillRect(x + 118, y + 84, 186, 3.4);
  const rb = rng(29);
  ctx.strokeStyle = 'rgba(0,0,0,0.20)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const fx = x + 126 + rb() * 168;
    ctx.beginPath(); ctx.moveTo(fx, y + 46); ctx.bezierCurveTo(fx + 6, y + 70, fx - 6, y + 92, fx + 3, y + 116); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#a85a52';
  ctx.beginPath();
  ctx.moveTo(x + 118, y + 46); ctx.bezierCurveTo(x + 150, y + 40, x + 172, y + 48, x + 196, y + 46);
  ctx.lineTo(x + 196, y + 64); ctx.bezierCurveTo(x + 168, y + 70, x + 142, y + 62, x + 118, y + 66);
  ctx.closePath(); ctx.fill();
  // bed frame rail + boots underneath
  ctx.fillStyle = C.woodDark; ctx.fillRect(x + 22, y + 112, 278, 14);
  for (const bx of [x + 66, x + 104]) {
    ctx.fillStyle = '#2e2015';
    rr(ctx, bx, y + 124, 16, 22, 4); ctx.fill();
    rr(ctx, bx - 2, y + 140, 30, 10, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,170,0.16)'; ctx.fillRect(bx + 2, y + 126, 4, 18);
  }
}

// ------------------------------------------------------------ washstand
function drawWashstand(ctx) {
  const x = 524, y = 438;
  shadowEllipse(ctx, x, 574, 52, 9, 0.4);
  // mirror
  ctx.fillStyle = C.woodDark; rr(ctx, x - 30, y - 86, 60, 78, 26); ctx.fill();
  ctx.fillStyle = grad(ctx, x - 24, y - 80, x + 24, y - 14, [[0, '#7d99a4'], [0.5, '#4e6a76'], [1, '#33494f']]);
  rr(ctx, x - 24, y - 80, 48, 66, 21); ctx.fill();
  glow(ctx, x + 12, y - 34, 26, '255,185,95', 0.55);
  ctx.fillStyle = 'rgba(230,244,248,0.28)';
  ctx.beginPath(); ctx.moveTo(x - 20, y - 16); ctx.lineTo(x + 2, y - 78); ctx.lineTo(x + 14, y - 78); ctx.lineTo(x - 8, y - 16); ctx.closePath(); ctx.fill();
  // stand
  woodPlanks(ctx, x - 42, y, 84, 12, C.wood, false, 12, 15);
  ctx.fillStyle = C.woodDark;
  for (const lx of [x - 38, x + 28]) ctx.fillRect(lx, y + 12, 10, 118);
  ctx.fillRect(x - 38, y + 104, 76, 8);
  // enamel basin with water + jug
  ctx.fillStyle = '#e9e4d4';
  ctx.beginPath(); ctx.ellipse(x - 6, y - 2, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, 0, y - 2, 0, y + 26, [[0, '#d8d2c0'], [1, '#a89e86']]);
  ctx.beginPath();
  ctx.moveTo(x - 40, y - 2); ctx.bezierCurveTo(x - 34, y + 24, x + 22, y + 24, x + 28, y - 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33566b';
  ctx.beginPath(); ctx.ellipse(x - 6, y - 3, 29, 8.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,225,238,0.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(x - 12, y - 4, 13, 3.4, 0, 0.2, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#3e6b8a'; ctx.beginPath(); ctx.ellipse(x - 6, y - 2, 34, 11, 0, 0, Math.PI * 2); ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#e9e4d4';
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 26); ctx.lineTo(x + 42, y - 26); ctx.lineTo(x + 45, y); ctx.lineTo(x + 27, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9c2ae'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x + 45, y - 13, 8, -1.1, 1.1); ctx.stroke();
  // towel on a rail
  ctx.strokeStyle = C.brass; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 44, y + 30); ctx.lineTo(x + 44, y + 30); ctx.stroke();
  ctx.fillStyle = grad(ctx, 0, y + 30, 0, y + 92, [[0, '#e6dcc2'], [1, '#bfb08c']]);
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 30); ctx.lineTo(x - 6, y + 30);
  ctx.bezierCurveTo(x - 4, y + 58, x - 10, y + 78, x - 8, y + 92);
  ctx.lineTo(x - 32, y + 92);
  ctx.bezierCurveTo(x - 36, y + 66, x - 30, y + 50, x - 34, y + 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a9ab0'; ctx.fillRect(x - 33, y + 82, 25, 4);
}

// ------------------------------------------------------------- wardrobe
function drawWardrobe(ctx, F) {
  const x = 880, y = 124, w = 126, h = 396;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 14, 11, 0.45);
  // carcass + cornice
  ctx.fillStyle = '#3a2817'; rr(ctx, x - 8, y - 14, w + 16, 24, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.14)'; ctx.fillRect(x - 8, y - 14, w + 16, 4);
  woodPlanks(ctx, x, y + 8, w, h - 8, '#54391f', true, 42, 23);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 3;
  rr(ctx, x, y + 8, w, h - 8, 5); ctx.stroke();

  if (F.wardrobeOpen) {
    // dark interior, rail, keeper's coat + oilskin, hat, boots, tin box
    ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#17110a'], [1, '#2a1e12']]);
    ctx.fillRect(x + 8, y + 18, w - 16, h - 40);
    glow(ctx, x + w / 2, y + 120, 110, '255,180,90', 0.20);
    ctx.strokeStyle = C.brass; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 16, y + 52); ctx.lineTo(x + w - 16, y + 52); ctx.stroke();
    const coat = (cx, col, len) => {
      ctx.strokeStyle = '#9aa6ae'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, y + 46, 6, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 17, y + 66); ctx.lineTo(cx, y + 54); ctx.lineTo(cx + 17, y + 66); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(cx - 19, y + 64);
      ctx.bezierCurveTo(cx - 24, y + 120, cx - 20, y + len - 30, cx - 22, y + len);
      ctx.lineTo(cx + 22, y + len);
      ctx.bezierCurveTo(cx + 20, y + len - 30, cx + 24, y + 120, cx + 19, y + 64);
      ctx.bezierCurveTo(cx + 8, y + 56, cx - 8, y + 56, cx - 19, y + 64);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, y + 66); ctx.lineTo(cx, y + len - 6); ctx.stroke();
      ctx.fillStyle = C.brass;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + 6, y + 92 + i * 30, 2.6, 0, Math.PI * 2); ctx.fill(); }
    };
    coat(x + 38, C.coat, 238);
    coat(x + 88, '#8a6d2b', 218); // yellow oilskin
    // sou'wester hat on a peg
    ctx.fillStyle = '#a8893c';
    ctx.beginPath(); ctx.ellipse(x + 88, y + 268, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 88, y + 262, 15, 11, 0, Math.PI, Math.PI * 2); ctx.fill();
    // tin box + boots at the bottom
    ctx.fillStyle = '#5e6a72'; rr(ctx, x + 16, y + h - 78, 52, 34, 4); ctx.fill();
    ctx.strokeStyle = '#39424b'; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, 'KEEPER', x + 42, y + h - 61, 10, C.cream, 'center', true);
    ctx.fillStyle = '#241708';
    for (const bx of [x + 80, x + 100]) { rr(ctx, bx, y + h - 84, 14, 34, 4); ctx.fill(); rr(ctx, bx - 2, y + h - 56, 26, 11, 4); ctx.fill(); }
    // open doors swung toward viewer
    for (const side of [0, 1]) {
      const dx = side ? x + w : x;
      const dir = side ? 1 : -1;
      ctx.save();
      ctx.translate(dx, 0); ctx.transform(1, 0, dir * -0.16, 1, 0, 0);
      woodPlanks(ctx, side ? 0 : -34, y + 14, 34, h - 34, '#64452a', true, 17, 24 + side);
      ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.5;
      rr(ctx, side ? 0 : -34, y + 14, 34, h - 34, 4); ctx.stroke();
      ctx.restore();
    }
  } else {
    // closed double doors with raised panels
    for (const side of [0, 1]) {
      const dx = x + 8 + side * (w / 2 - 6), dw = w / 2 - 12;
      ctx.strokeStyle = 'rgba(20,12,4,0.75)'; ctx.lineWidth = 2.5;
      rr(ctx, dx, y + 20, dw, h - 52, 4); ctx.stroke();
      for (const [py, ph] of [[y + 34, 150], [y + 202, 150]]) {
        ctx.fillStyle = 'rgba(255,220,170,0.07)';
        rr(ctx, dx + 8, py, dw - 16, ph, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(20,12,4,0.6)'; ctx.lineWidth = 2;
        rr(ctx, dx + 8, py, dw - 16, ph, 5); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,220,170,0.13)';
        rr(ctx, dx + 11, py + 3, dw - 22, ph - 6, 4); ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + w / 2 - 1.5, y + 16, 3, h - 44);
    // 3-dial combination plate across the seam — the lock, unmistakable
    const px = x + w / 2, py = y + 196;
    shadowEllipse(ctx, px, py + 52, 58, 8, 0.4);
    const pg = grad(ctx, px - 56, py - 44, px + 56, py + 44, [[0, '#4a525c'], [0.5, '#2e353d'], [1, '#1a2026']]);
    ctx.fillStyle = pg; rr(ctx, px - 56, py - 46, 112, 92, 10); ctx.fill();
    ctx.strokeStyle = C.brass; ctx.lineWidth = 2.4; ctx.stroke();
    txt(ctx, 'COMBINATION', px, py - 33, 10.5, C.amberBright, 'center', true);
    const vals = F.wardrobeDials || [0, 0, 0];
    [-34, 0, 34].forEach((off, i) => dialWheel(ctx, px + off, py + 4, 15, vals[i] ?? 0));
    txt(ctx, '▲  ▲  ▲', px, py + 36, 9, C.paperDark, 'center', true);
    rivets(ctx, px - 47, py - 38, 94, 76, 2, C.brass);
    // knobs
    for (const kx of [px - 68, px + 68]) {
      ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(kx, py, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,246,215,0.6)'; ctx.beginPath(); ctx.arc(kx - 2, py - 2, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
  // plinth feet
  ctx.fillStyle = '#2c1c0e';
  ctx.fillRect(x + 4, y + h - 16, 20, 16); ctx.fillRect(x + w - 24, y + h - 16, 20, 16);
}

// ------------------------------------------------- stairs + door + keypad
function drawStairs(ctx, F, t) {
  // doorway at top of the stair, keypad beside it
  const dx = 1112, dy = 78, dw = 128, dh = 252;
  shadowEllipse(ctx, dx + dw / 2, dy + dh + 10, 76, 9, 0.35);
  ctx.fillStyle = '#2c383f'; rr(ctx, dx - 12, dy - 12, dw + 24, dh + 18, 14); ctx.fill();
  ctx.fillStyle = 'rgba(255,235,200,0.09)'; rr(ctx, dx - 12, dy - 12, dw + 24, 9, 7); ctx.fill();
  if (F.doorOpen) {
    ctx.fillStyle = grad(ctx, dx, dy, dx, dy + dh, [[0, '#0d2c40'], [1, '#1d4a52']]);
    ctx.fillRect(dx, dy, dw, dh);
    glow(ctx, dx + dw / 2, dy + 90, 120, '150,220,220', 0.5);
    rainStreaks(ctx, t, dx, dy, dw, dh, 34, 0.5);
    // swung-open door leaf
    ctx.save(); ctx.translate(dx, 0); ctx.transform(1, 0, 0.18, 1, 0, 0);
    woodPlanks(ctx, -44, dy + 4, 44, dh - 8, '#64452a', true, 22, 27);
    ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.5; rr(ctx, -44, dy + 4, 44, dh - 8, 4); ctx.stroke();
    ctx.restore();
  } else {
    woodPlanks(ctx, dx, dy, dw, dh, '#5a3f26', true, 32, 26);
    ctx.strokeStyle = '#241708'; ctx.lineWidth = 3; rr(ctx, dx, dy, dw, dh, 6); ctx.stroke();
    // iron straps + studs
    for (const sy of [dy + 34, dy + dh - 44]) {
      ctx.fillStyle = C.iron; ctx.fillRect(dx + 4, sy, dw - 8, 13);
      rivets(ctx, dx + 14, sy + 6.5, dw - 28, 0, 5, '#8a959e');
    }
    // round porthole with storm glass
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 88, 31, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = grad(ctx, dx, dy + 60, dx, dy + 116, [[0, '#1b4258'], [1, '#0d2438']]);
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 88, 25, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 88, 25, 0, Math.PI * 2); ctx.clip();
    rainStreaks(ctx, t, dx + dw / 2 - 25, dy + 63, 50, 50, 16, 0.6);
    glow(ctx, dx + dw / 2 + 12, dy + 100, 24, '255,185,95', 0.4);
    ctx.restore();
    ctx.strokeStyle = C.brass; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 88, 28, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = C.brass;
      ctx.beginPath(); ctx.arc(dx + dw / 2 + Math.cos(a) * 28, dy + 88 + Math.sin(a) * 28, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    txt(ctx, 'TO THE LAMP', dx + dw / 2, dy + 148, 14, C.paper, 'center', true);
    txt(ctx, 'KEEP OUT OF THE WIND', dx + dw / 2, dy + 168, 8.5, C.paperDark, 'center', true);
    // handle + keyhole
    ctx.strokeStyle = C.ironLight; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(dx + 22, dy + 196, 13, 0.4, Math.PI * 1.7); ctx.stroke();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(dx + 22, dy + 182, 6, 0, Math.PI * 2); ctx.fill();
  }

  // KEYPAD — glowing, unmissable, left of the door
  const kx = 1032, ky = 150, kw = 62, kh = 104;
  glow(ctx, kx + kw / 2, ky + kh / 2, 86, '90,230,200', F.doorOpen ? 0.10 : 0.30 + 0.08 * Math.sin(t * 2.4));
  shadowEllipse(ctx, kx + kw / 2, ky + kh + 8, 38, 6, 0.35);
  ctx.fillStyle = grad(ctx, kx, ky, kx + kw, ky + kh, [[0, '#39424b'], [1, '#1a2026']]);
  rr(ctx, kx, ky, kw, kh, 9); ctx.fill();
  ctx.strokeStyle = F.doorOpen ? '#3f7a4e' : C.brass; ctx.lineWidth = 2.4; ctx.stroke();
  // display
  ctx.fillStyle = F.doorOpen ? '#12351f' : '#0a2a26';
  rr(ctx, kx + 8, ky + 8, kw - 16, 22, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(120,240,210,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  txt(ctx, F.doorOpen ? 'OPEN' : '· · · ·', kx + kw / 2, ky + 20, F.doorOpen ? 13 : 15,
    F.doorOpen ? '#7fe8a8' : '#6fe8cf', 'center', true, 'ui-monospace, monospace');
  // digit keys 1-9, *, 0, #
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  keys.forEach((k, i) => {
    const cx = kx + 8 + (i % 3) * 16, cy = ky + 36 + Math.floor(i / 3) * 16;
    ctx.fillStyle = '#232a31'; rr(ctx, cx, cy, 14, 13, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(140,230,205,0.45)'; ctx.lineWidth = 1; ctx.stroke();
    txt(ctx, k, cx + 7, cy + 7, 9.5, '#a8f0dc', 'center', true, 'ui-monospace, monospace');
  });
  // status LED
  const ledOn = F.doorOpen || Math.sin(t * 3.2) > -0.2;
  ctx.fillStyle = F.doorOpen ? '#4ee88a' : ledOn ? '#e84e3d' : '#6e2a22';
  ctx.beginPath(); ctx.arc(kx + kw - 10, ky + kh - 8, 3.6, 0, Math.PI * 2); ctx.fill();
  txt(ctx, 'CODE', kx + 18, ky + kh - 8, 8, C.paperDark, 'center', true);
  // conduit down the wall
  ctx.strokeStyle = '#2a2f36'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(kx + kw / 2, ky + kh); ctx.lineTo(kx + kw / 2, ky + kh + 130); ctx.stroke();

  // spiral stair: iron treads sweeping down-left, newel post, rope rail
  const cxp = 1176, cyp = 512;
  ctx.strokeStyle = '#39424b'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cxp, 336); ctx.lineTo(cxp, 556); ctx.stroke();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(cxp, 330, 10, 0, Math.PI * 2); ctx.fill();
  const steps = 9;
  for (let i = steps - 1; i >= 0; i--) {
    const f = i / (steps - 1);
    const sy = 352 + f * 196;
    const sw = 58 + f * 118;           // treads widen toward viewer
    const sx = cxp - sw;
    shadowEllipse(ctx, sx + sw / 2, sy + 20, sw / 2, 7, 0.3);
    ctx.fillStyle = grad(ctx, sx, sy, sx, sy + 15, [[0, '#4a525c'], [1, '#22282e']]);
    ctx.beginPath();
    ctx.moveTo(cxp, sy - 4); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx + 8, sy + 19); ctx.lineTo(cxp, sy + 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,170,0.14)';
    ctx.beginPath(); ctx.moveTo(cxp, sy - 4); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx + 3, sy + 10); ctx.lineTo(cxp, sy); ctx.closePath(); ctx.fill();
    // baluster
    ctx.strokeStyle = '#39424b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx + 10, sy + 8); ctx.lineTo(sx + 10, sy - 44); ctx.stroke();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(sx + 10, sy - 46, 4, 0, Math.PI * 2); ctx.fill();
  }
  // rope handrail through baluster tops
  ctx.strokeStyle = '#a8895c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < steps; i++) {
    const f = i / (steps - 1);
    const sy = 352 + f * 196 - 46, sx = cxp - (58 + f * 118) + 10;
    i === 0 ? ctx.moveTo(sx, sy) : ctx.quadraticCurveTo(sx + 26, sy + 12, sx, sy);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,42,18,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < steps; i++) {
    const f = i / (steps - 1);
    const sy = 352 + f * 196 - 44, sx = cxp - (58 + f * 118) + 10;
    i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
  }
  ctx.stroke();
}

// ------------------------------------------------------------------ rug
function drawRug(ctx, F) {
  const x = 410, y = 552, w = 380, h = 76;
  shadowEllipse(ctx, x + w / 2, y + h + 4, w / 2, 10, 0.4);
  ctx.save();
  // slight perspective trapezoid
  ctx.beginPath();
  ctx.moveTo(x + 26, y); ctx.lineTo(x + w - 26, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#5e2c34'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#6e3640'; ctx.fillRect(x + 14, y + 8, w - 28, h - 16);
  ctx.strokeStyle = C.blanketStripe; ctx.lineWidth = 3;
  ctx.strokeRect(x + 22, y + 13, w - 44, h - 26);
  ctx.strokeStyle = 'rgba(201,168,106,0.55)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 32, y + 19, w - 64, h - 38);
  // diamond medallions
  for (let i = 0; i < 5; i++) {
    const mx = x + 66 + i * 66, my = y + h / 2;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = i % 2 ? '#c9a86a' : '#8fc7b8'; ctx.lineWidth = 2.4;
    ctx.strokeRect(-15, -15, 30, 30);
    ctx.fillStyle = i % 2 ? 'rgba(201,168,106,0.35)' : 'rgba(143,199,184,0.30)';
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();
  }
  // wear: pale scuffed path across the middle
  const wg = radial(ctx, x + w / 2, y + h / 2, 20, 190, [[0, 'rgba(232,220,192,0.20)'], [1, 'rgba(232,220,192,0)']]);
  ctx.fillStyle = wg; ctx.fillRect(x, y, w, h);
  const rw = rng(37);
  ctx.fillStyle = 'rgba(232,220,192,0.16)';
  for (let i = 0; i < 60; i++) ctx.fillRect(x + rw() * w, y + rw() * h, 3, 1.6);
  ctx.restore();
  // fringe
  ctx.strokeStyle = '#cbbd97'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const fx = x + 8 + i * ((w - 16) / 25);
    ctx.beginPath(); ctx.moveTo(fx, y + h); ctx.lineTo(fx + (i % 2 ? 2 : -2), y + h + 8); ctx.stroke();
  }
  // curled corner (bottom-left) — something has been disturbed here
  if (!F.rugLifted) {
    ctx.fillStyle = '#7d424c';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + h);
    ctx.bezierCurveTo(x + 34, y + h - 4, x + 58, y + h - 26, x + 66, y + h - 44);
    ctx.bezierCurveTo(x + 40, y + h - 34, x + 16, y + h - 18, x + 2, y + h - 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.blanketStripe; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x + 30, y + h - 6, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    // flipped back: pale underside + bare boards beneath
    ctx.fillStyle = '#a89372';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + h); ctx.lineTo(x + 128, y + h); ctx.lineTo(x + 96, y + 14); ctx.lineTo(x + 30, y + 22);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  }
}

// ---------------------------------------------------------------- grate
function drawGrate(ctx, F) {
  const x = 836, y = 556, w = 126, h = 68;
  shadowEllipse(ctx, x + w / 2, y + h + 5, w / 2 + 8, 9, 0.45);
  // iron frame set into the floor, slight perspective
  ctx.fillStyle = '#1c2126';
  ctx.beginPath();
  ctx.moveTo(x + 10, y); ctx.lineTo(x + w - 10, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a525c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 7); ctx.lineTo(x + w - 18, y + 7); ctx.lineTo(x + w - 9, y + h - 7); ctx.lineTo(x + 9, y + h - 7);
  ctx.closePath(); ctx.clip();
  if (F.grateOpen) {
    // black drop to the cellar, ladder rungs, cold air
    ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#05090d'], [1, '#0e1c26']]);
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#5a6a72'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const rx of [x + 44, x + 82]) { ctx.beginPath(); ctx.moveTo(rx, y + 8); ctx.lineTo(rx + (rx < x + 63 ? -4 : 4), y + h - 6); ctx.stroke(); }
    for (let i = 0; i < 3; i++) {
      const ry = y + 20 + i * 17;
      ctx.beginPath(); ctx.moveTo(x + 42 - i, ry); ctx.lineTo(x + 84 + i, ry); ctx.stroke();
    }
    glow(ctx, x + w / 2, y + h - 8, 60, '120,190,215', 0.22);
  } else {
    ctx.fillStyle = '#0a1218'; ctx.fillRect(x, y, w, h);
    // bars
    for (let i = 0; i < 6; i++) {
      const bx = x + 22 + i * 17;
      ctx.fillStyle = grad(ctx, bx, 0, bx + 9, 0, [[0, '#59636c'], [0.5, '#39424b'], [1, '#1c2126']]);
      ctx.beginPath();
      ctx.moveTo(bx, y + 7); ctx.lineTo(bx + 9, y + 7); ctx.lineTo(bx + 11, y + h - 7); ctx.lineTo(bx - 2, y + h - 7);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#2e353d'; ctx.fillRect(x + 12, y + h / 2 - 5, w - 24, 10);
    rivets(ctx, x + 22, y + h / 2, w - 44, 0, 5, '#8a959e');
  }
  ctx.restore();
  rivets(ctx, x + 16, y + 8, w - 32, h - 16, 2, '#6a757e');
  if (F.grateOpen) {
    // lid thrown back against the wardrobe plinth
    ctx.save(); ctx.translate(x + w + 4, y + h); ctx.rotate(0.5);
    ctx.fillStyle = '#232a31'; rr(ctx, 0, -h, 14, h, 4); ctx.fill();
    ctx.strokeStyle = '#4a525c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    padlock(ctx, x + 16, y + h - 4, 24, true);
  } else {
    // hasp + padlock, front and centre
    ctx.fillStyle = '#39424b'; rr(ctx, x + w / 2 - 13, y + h - 26, 26, 20, 4); ctx.fill();
    ctx.strokeStyle = '#12171b'; ctx.lineWidth = 2; ctx.stroke();
    padlock(ctx, x + w / 2, y + h - 8, 34, false);
  }
  txt(ctx, 'CELLAR', x + w / 2, y - 12, 11, C.paperDark, 'center', true);
}

// ----------------------------------------------------------------- desk
function drawDesk(ctx, F, t) {
  const x = 574, topY = 452, w = 276;
  shadowEllipse(ctx, x + w / 2, 578, w / 2 + 18, 13, 0.45);
  // pedestals
  for (const px of [x + 8, x + w - 78]) {
    woodPlanks(ctx, px, topY + 16, 70, 104, '#4e3620', true, 35, 33);
    ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.5;
    rr(ctx, px, topY + 16, 70, 104, 4); ctx.stroke();
  }
  // left pedestal: three small drawers
  for (let i = 0; i < 3; i++) {
    const dy = topY + 24 + i * 32;
    ctx.strokeStyle = 'rgba(20,12,4,0.7)'; ctx.lineWidth = 2;
    rr(ctx, x + 16, dy, 54, 26, 3); ctx.stroke();
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.arc(x + 43, dy + 13, 4, 0, Math.PI * 2); ctx.fill();
  }
  // kneehole shadow + chair back peeking
  ctx.fillStyle = 'rgba(8,5,2,0.55)'; ctx.fillRect(x + 82, topY + 18, w - 164, 100);
  ctx.fillStyle = '#3a2817';
  rr(ctx, x + 116, topY + 44, 74, 12, 6); ctx.fill();
  for (const sx of [x + 124, x + 148, x + 172]) ctx.fillRect(sx, topY + 44, 7, 62);
  // THE locked drawer (right pedestal, big, padlocked)
  const ddx = x + w - 72, ddy = topY + 24, ddw = 58, ddh = 56;
  if (F.drawerOpen) {
    ctx.fillStyle = '#17100a'; rr(ctx, ddx, ddy, ddw, ddh, 3); ctx.fill();
    // drawer box slid out toward viewer
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.moveTo(ddx - 4, ddy + ddh); ctx.lineTo(ddx + ddw + 4, ddy + ddh);
    ctx.lineTo(ddx + ddw + 12, ddy + ddh + 30); ctx.lineTo(ddx - 12, ddy + ddh + 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6544';
    ctx.beginPath();
    ctx.moveTo(ddx - 4, ddy + ddh); ctx.lineTo(ddx + ddw + 4, ddy + ddh);
    ctx.lineTo(ddx + ddw - 2, ddy + ddh + 12); ctx.lineTo(ddx + 2, ddy + ddh + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.paper; ctx.fillRect(ddx + 8, ddy + ddh + 4, 34, 10);
    ctx.strokeStyle = '#241708'; ctx.lineWidth = 2;
    rr(ctx, ddx - 12, ddy + ddh + 28, ddw + 24, 14, 3); ctx.stroke();
    ctx.fillStyle = '#54391f'; rr(ctx, ddx - 12, ddy + ddh + 28, ddw + 24, 14, 3); ctx.fill();
    padlock(ctx, ddx + ddw + 16, ddy + ddh + 30, 22, true);
  } else {
    ctx.fillStyle = 'rgba(255,220,170,0.06)'; rr(ctx, ddx, ddy, ddw, ddh, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,4,0.85)'; ctx.lineWidth = 2.6;
    rr(ctx, ddx, ddy, ddw, ddh, 3); ctx.stroke();
    rr(ctx, ddx + 6, ddy + 6, ddw - 12, ddh - 12, 3); ctx.stroke();
    // hasp + padlock
    ctx.fillStyle = C.iron; rr(ctx, ddx + ddw / 2 - 9, ddy + 12, 18, 22, 3); ctx.fill();
    rivets(ctx, ddx + ddw / 2 - 5, ddy + 16, 10, 14, 2, '#8a959e');
    padlock(ctx, ddx + ddw / 2, ddy + 42, 32, false);
  }
  // desktop slab
  ctx.fillStyle = grad(ctx, x, topY, x, topY + 18, [[0, '#7a5636'], [1, '#4e3620']]);
  rr(ctx, x - 8, topY, w + 16, 18, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,225,180,0.20)'; ctx.fillRect(x - 8, topY, w + 16, 3);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 2; rr(ctx, x - 8, topY, w + 16, 18, 5); ctx.stroke();

  // ---- on the desk: logbook open, papers, ink, spectacles, oil lamp ----
  // blotter
  ctx.fillStyle = '#2e4a42'; rr(ctx, x + 52, topY - 8, 150, 12, 3); ctx.fill();
  // open logbook
  ctx.save(); ctx.translate(x + 128, topY - 6);
  ctx.fillStyle = '#5e2c2c'; rr(ctx, -58, -16, 116, 18, 3); ctx.fill();
  for (const side of [0, 1]) {
    const dir = side ? 1 : -1;
    ctx.fillStyle = grad(ctx, 0, -16, dir * 54, 0, [[0, '#e2d4ae'], [1, '#f2e7cb']]);
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.bezierCurveTo(dir * 20, -20, dir * 40, -18, dir * 54, -13);
    ctx.lineTo(dir * 54, 0);
    ctx.bezierCurveTo(dir * 36, -5, dir * 18, -4, 0, 1);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    // handwriting lines
    ctx.strokeStyle = 'rgba(50,60,90,0.65)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    const rl = rng(43 + side);
    for (let i = 0; i < 4; i++) {
      const ly = -12 + i * 3.6;
      ctx.beginPath();
      ctx.moveTo(dir * 7, ly);
      ctx.bezierCurveTo(dir * 22, ly - 1.4, dir * 34, ly + 1.2, dir * (38 + rl() * 12), ly);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(90,70,40,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 1); ctx.stroke();
  ctx.restore();
  txt(ctx, 'LOG', x + 128, topY - 30, 10, C.paperDark, 'center', true);
  // loose papers + envelope, slightly askew
  ctx.save(); ctx.translate(x + 34, topY - 4); ctx.rotate(-0.14);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-24, -14, 48, 16);
  ctx.strokeStyle = 'rgba(90,70,40,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(-24, -14, 48, 16);
  ctx.strokeStyle = 'rgba(50,60,90,0.6)';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-19, -9 + i * 4.4); ctx.lineTo(14 - i * 5, -9 + i * 4.4); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.translate(x + 196, topY - 3); ctx.rotate(0.1);
  ctx.fillStyle = '#dcc9a0'; ctx.fillRect(-26, -12, 52, 15);
  ctx.strokeStyle = 'rgba(90,70,40,0.55)'; ctx.strokeRect(-26, -12, 52, 15);
  ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(0, 1); ctx.lineTo(26, -12); ctx.stroke();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // ink bottle + dip pen
  ctx.fillStyle = '#1c2a3a'; rr(ctx, x + 216, topY - 18, 17, 18, 3); ctx.fill();
  ctx.fillStyle = '#0c141e'; ctx.fillRect(x + 219, topY - 22, 11, 6);
  ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 206, topY - 2); ctx.lineTo(x + 238, topY - 20); ctx.stroke();
  ctx.fillStyle = C.brassLight;
  ctx.beginPath(); ctx.moveTo(x + 206, topY - 2); ctx.lineTo(x + 199, topY + 2); ctx.lineTo(x + 209, topY + 3); ctx.closePath(); ctx.fill();
  // spectacles
  ctx.strokeStyle = C.brass; ctx.lineWidth = 1.8;
  for (const gx of [x + 66, x + 86]) { ctx.beginPath(); ctx.arc(gx, topY - 12, 8, 0, Math.PI * 2); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x + 74, topY - 14); ctx.lineTo(x + 78, topY - 14); ctx.stroke();

  // oil lamp — the room's heart
  const lx = x + 248, ly = topY;
  glow(ctx, lx, ly - 58, 190, '255,185,90', 0.5 * flicker(t, 2));
  shadowEllipse(ctx, lx, ly + 2, 30, 6, 0.4);
  ctx.fillStyle = grad(ctx, lx - 22, ly - 26, lx + 22, ly, [[0, C.brassLight], [0.5, C.brass], [1, C.brassDark]]);
  ctx.beginPath();
  ctx.moveTo(lx - 23, ly); ctx.bezierCurveTo(lx - 24, ly - 18, lx - 12, ly - 26, lx - 7, ly - 30);
  ctx.lineTo(lx + 7, ly - 30);
  ctx.bezierCurveTo(lx + 12, ly - 26, lx + 24, ly - 18, lx + 23, ly);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = C.brassDark; ctx.fillRect(lx - 9, ly - 38, 18, 9);
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(lx + 14, ly - 33, 5, 0, Math.PI * 2); ctx.fill();
  flame(ctx, lx, ly - 40, 1.05, t, 2);
  // glass chimney
  ctx.fillStyle = 'rgba(255,226,170,0.14)';
  ctx.beginPath();
  ctx.moveTo(lx - 11, ly - 36);
  ctx.bezierCurveTo(lx - 15, ly - 58, lx - 8, ly - 72, lx - 7, ly - 92);
  ctx.lineTo(lx + 7, ly - 92);
  ctx.bezierCurveTo(lx + 8, ly - 72, lx + 15, ly - 58, lx + 11, ly - 36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lx - 8, ly - 44); ctx.bezierCurveTo(lx - 11, ly - 60, lx - 6, ly - 74, lx - 5, ly - 88); ctx.stroke();

  // a loose log page slipped from the drawer, propped at the desk's left end
  if (F.drawerOpen && !F.page1) {
    ctx.save(); ctx.translate(x + 30, topY - 26); ctx.rotate(-0.09);
    shadowEllipse(ctx, 3, 27, 27, 5, 0.4);
    ctx.fillStyle = grad(ctx, 0, -27, 0, 27, [[0, '#f6edd4'], [1, '#dcc9a0']]);
    ctx.fillRect(-24, -27, 48, 54);
    ctx.strokeStyle = 'rgba(90,70,40,0.65)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(-24, -27, 48, 54);
    ctx.strokeStyle = 'rgba(50,60,90,0.65)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(-17, -16 + i * 7); ctx.lineTo(14 - (i % 3) * 6, -16 + i * 7); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(176,58,46,0.85)';
    ctx.beginPath(); ctx.moveTo(24, 27); ctx.lineTo(24, 13); ctx.lineTo(10, 27); ctx.closePath(); ctx.fill();
    ctx.restore();
    glint(ctx, x + 8, topY - 52, t, 1.1);
  }
}
