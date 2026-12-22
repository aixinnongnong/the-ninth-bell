// scene-cellar.js — the oil cellar: cold stone, barrels, and the fuse box.
import {
  C, rr, grad, radial, rng, flicker, shadowEllipse, glow, woodPlanks,
  stoneWall, padlock, rivets, vignette, grainSpeckle, txt, shade, flame,
} from './draw-helpers.js';

export const HOTSPOTS = [
  { id: 'stairsUpCellar', x: 52,   y: 72,  w: 212, h: 392, label: 'Stairs up' },
  { id: 'fusebox',        x: 326,  y: 122, w: 138, h: 186, label: 'Fuse box' },
  { id: 'shelves',        x: 496,  y: 132, w: 272, h: 232, label: 'Store shelves' },
  { id: 'drum',           x: 812,  y: 288, w: 162, h: 278, label: 'Lamp-oil drum' },
  { id: 'barrels',        x: 1002, y: 348, w: 242, h: 222, label: 'Barrels' },
  { id: 'crate',          x: 292,  y: 424, w: 182, h: 152, label: 'Nailed crate' },
  { id: 'workbench',      x: 514,  y: 412, w: 288, h: 162, label: 'Workbench' },
  { id: 'puddle',         x: 420,  y: 556, w: 380, h: 72,  label: 'Puddle' },
];

export function hotspotVisible(S, id) { return true; }

export function draw(ctx, S, t) {
  const F = S.flags || {};
  const lit = !!F.cellarLit;
  const lantern = !!F.lanternLit;

  // ---- vaulted stone shell ----
  stoneWall(ctx, 0, 44, 1280, 470, 53, '#46525b');
  ctx.fillStyle = grad(ctx, 0, 44, 0, 514, [[0, 'rgba(4,10,16,0.62)'], [0.45, 'rgba(4,10,16,0.14)'], [1, 'rgba(4,10,16,0.34)']]);
  ctx.fillRect(0, 44, 1280, 470);
  // barrel-vault arch ribs
  for (const ax of [320, 640, 960]) {
    ctx.strokeStyle = 'rgba(16,24,30,0.75)'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.arc(ax, 470, 430, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,215,225,0.10)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ax, 470, 445, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
  }
  // damp streaks running down the stone
  const rd = rng(67);
  for (let i = 0; i < 26; i++) {
    const sx = rd() * 1280, sl = 60 + rd() * 260;
    ctx.fillStyle = `rgba(10,20,24,${0.10 + rd() * 0.16})`;
    ctx.fillRect(sx, 60 + rd() * 80, 5 + rd() * 14, sl);
  }
  // green algae bloom low on the walls
  for (let i = 0; i < 40; i++) {
    const gx = rd() * 1280, gy = 420 + rd() * 90;
    ctx.fillStyle = `rgba(52,96,66,${0.08 + rd() * 0.16})`;
    ctx.beginPath(); ctx.ellipse(gx, gy, 14 + rd() * 34, 7 + rd() * 12, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ---- flagstone floor ----
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 514, 1280, 126); ctx.clip();
  ctx.fillStyle = '#232d33'; ctx.fillRect(0, 514, 1280, 126);
  const rf = rng(71);
  for (let row = 0; row < 3; row++) {
    const fy = 514 + row * 44, fh = 44;
    let fx = -30 - rf() * 60;
    while (fx < 1280) {
      const fw = 150 + rf() * 130;
      ctx.fillStyle = shade('#4c5a62', 0.72 + rf() * 0.42);
      rr(ctx, fx + 4, fy + 4, fw - 8, fh - 8, 9); ctx.fill();
      ctx.fillStyle = 'rgba(210,230,238,0.08)';
      rr(ctx, fx + 4, fy + 4, fw - 8, 8, 7); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.20)';
      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.arc(fx + 12 + rf() * (fw - 24), fy + 10 + rf() * (fh - 20), 1.4 + rf() * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      fx += fw;
    }
  }
  ctx.fillStyle = grad(ctx, 0, 514, 0, 640, [[0, 'rgba(0,0,0,0.10)'], [1, 'rgba(0,0,0,0.42)']]);
  ctx.fillRect(0, 514, 1280, 126);
  ctx.restore();

  drawPipes(ctx, t);
  drawStairsUp(ctx, t);
  drawFusebox(ctx, F, t);
  drawShelves(ctx, F);
  drawDrum(ctx, F, t);
  drawBarrels(ctx, F, t);
  drawCrate(ctx, F);
  drawWorkbench(ctx, F, t);
  drawPuddle(ctx, F, t);

  // cobwebs in the high corners
  cobweb(ctx, 1280, 44, -1, 1, 120);
  cobweb(ctx, 264, 44, 1, 1, 84);

  // ---- lighting states ----
  if (lit) {
    drawBulb(ctx, t);
    glow(ctx, 640, 190, 640, '255,205,130', 0.20 * flicker(t, 21));
    glow(ctx, 640, 540, 520, '255,190,110', 0.10);
  } else if (lantern) {
    // warm pool of lantern light, edges falling to black
    const g = ctx.createRadialGradient(640, 400, 90, 640, 400, 660);
    g.addColorStop(0, 'rgba(4,8,12,0)');
    g.addColorStop(0.45, 'rgba(4,8,12,0.28)');
    g.addColorStop(1, 'rgba(2,5,8,0.94)');
    ctx.fillStyle = g; ctx.fillRect(0, 44, 1280, 596);
    glow(ctx, 640, 430, 380, '255,180,90', 0.30 * flicker(t, 5));
    // the lantern itself, set down centre-frame
    drawFloorLantern(ctx, 640, 596, t);
  } else {
    // near-dark: faint shapes only, a blade of light from the grate above
    ctx.fillStyle = 'rgba(3,7,11,0.80)';
    ctx.fillRect(0, 44, 1280, 596);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const shaft = grad(ctx, 880, 44, 800, 640, [[0, 'rgba(255,205,140,0.20)'], [1, 'rgba(255,205,140,0.02)']]);
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(838, 44); ctx.lineTo(950, 44); ctx.lineTo(1010, 640); ctx.lineTo(760, 640);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // grate bars silhouetted in the shaft
    ctx.fillStyle = 'rgba(3,7,11,0.55)';
    for (let i = 0; i < 5; i++) ctx.fillRect(852 + i * 22, 44, 9, 90);
    glow(ctx, 892, 600, 130, '255,205,140', 0.16);
    // two faint rat eyes in the dark, blinking
    if (Math.sin(t * 0.7) > -0.85) {
      glow(ctx, 1128, 592, 18, '255,90,60', 0.5);
      ctx.fillStyle = '#ff7a5c';
      ctx.beginPath(); ctx.arc(1122, 592, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(1134, 592, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    txt(ctx, 'It is pitch dark down here.', 640, 118, 19, 'rgba(200,220,232,0.75)', 'center', false);
  }

  vignette(ctx, lit ? 0.36 : 0.55);
  grainSpeckle(ctx, 83, 380, 0.05);
}

function cobweb(ctx, x, y, dx, dy, r) {
  ctx.save();
  ctx.strokeStyle = 'rgba(220,232,238,0.30)'; ctx.lineWidth = 1.1;
  const spokes = 6;
  for (let i = 0; i <= spokes; i++) {
    const a = (i / spokes) * Math.PI * 0.5;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + dx * Math.cos(a) * r, y + dy * Math.sin(a) * r); ctx.stroke();
  }
  for (let ring = 1; ring <= 4; ring++) {
    const rr2 = (ring / 4) * r;
    ctx.beginPath();
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * Math.PI * 0.5;
      const sag = 0.88 + 0.12 * Math.cos(a * spokes * 2);
      const px = x + dx * Math.cos(a) * rr2 * sag;
      const py = y + dy * Math.sin(a) * rr2 * sag;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ----------------------------------------------------------------- pipes
function drawPipes(ctx, t) {
  // two runs along the ceiling, elbows, valves, drips
  const pipe = (y, r, colA, colB) => {
    ctx.fillStyle = grad(ctx, 0, y - r, 0, y + r, [[0, colB], [0.35, colA], [1, '#141a1f']]);
    ctx.fillRect(0, y - r, 1280, r * 2);
    ctx.fillStyle = 'rgba(230,242,248,0.20)'; ctx.fillRect(0, y - r + 2, 1280, 3);
    for (let fx = 120; fx < 1280; fx += 230) {
      ctx.fillStyle = '#1c2329'; ctx.fillRect(fx, y - r - 4, 14, r * 2 + 8);
      rivets(ctx, fx + 7, y - r + 3, 0, r * 2 - 6, 1, '#7d8b92');
    }
  };
  pipe(78, 13, '#5a6a72', '#39464f');
  pipe(112, 9, '#6e5a42', '#4a3a28'); // copper-ish feed
  // vertical drop to the drum
  ctx.fillStyle = grad(ctx, 884, 0, 906, 0, [[0, '#39464f'], [0.4, '#5a6a72'], [1, '#141a1f']]);
  ctx.fillRect(884, 78, 22, 232);
  for (const fy of [150, 240]) { ctx.fillStyle = '#1c2329'; ctx.fillRect(880, fy, 30, 12); }
  // valve wheel on the drop
  valveWheel(ctx, 895, 196, 24, t * 0); // static, rusty
  // drip from a joint, falling into the puddle line
  const dripY = 92 + ((t * 190) % 440);
  ctx.fillStyle = 'rgba(180,220,235,0.85)';
  ctx.beginPath(); ctx.ellipse(1018, dripY, 2.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,220,235,0.5)';
  ctx.beginPath(); ctx.ellipse(1018, 96, 3.4, 5, 0, 0, Math.PI * 2); ctx.fill();
  // hanging chains + hook
  ctx.strokeStyle = '#39424b'; ctx.lineWidth = 3;
  for (const cx of [470, 1080]) {
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.ellipse(cx, 96 + i * 11, 4.4, 6.4, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, 202, 11, Math.PI * 0.1, Math.PI * 1.35); ctx.stroke();
  }
}

function valveWheel(ctx, x, y, r, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  shadowEllipse(ctx, 3, r + 6, r, 5, 0.3);
  ctx.strokeStyle = C.red; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#7d2a20'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
  }
  ctx.fillStyle = '#39424b'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,180,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
  ctx.restore();
}

// -------------------------------------------------------------- stairs up
function drawStairsUp(ctx, t) {
  // stone stair climbing left-to-right into a lit doorway slit
  const steps = 8;
  for (let i = steps - 1; i >= 0; i--) {
    const f = i / (steps - 1);
    const sx = 58 + f * 150, sy = 452 - f * 330;
    const sw = 196 - f * 66;
    ctx.fillStyle = shade('#54626b', 0.66 + f * 0.4);
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + sw, sy); ctx.lineTo(sx + sw, sy + 44); ctx.lineTo(sx, sy + 44);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(230,242,248,0.13)'; ctx.fillRect(sx, sy, sw, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(sx, sy + 36, sw, 8);
    ctx.strokeStyle = 'rgba(10,16,20,0.6)'; ctx.lineWidth = 1.6;
    ctx.strokeRect(sx, sy, sw, 44);
  }
  // doorway at the top, warm light leaking round the door
  const dx = 148, dy = 66, dw = 104, dh = 150;
  glow(ctx, dx + dw / 2, dy + dh / 2, 150, '255,190,100', 0.34);
  ctx.fillStyle = '#2c383f'; rr(ctx, dx - 10, dy - 10, dw + 20, dh + 14, 12); ctx.fill();
  woodPlanks(ctx, dx, dy, dw, dh, '#54391f', true, 26, 29);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 3; rr(ctx, dx, dy, dw, dh, 5); ctx.stroke();
  // light seams
  ctx.fillStyle = 'rgba(255,214,140,0.95)';
  ctx.fillRect(dx + 2, dy + dh - 5, dw - 4, 3.4);
  ctx.fillRect(dx + dw - 4, dy + 4, 2.6, dh - 8);
  ctx.fillStyle = 'rgba(255,190,100,0.30)';
  ctx.beginPath();
  ctx.moveTo(dx, dy + dh); ctx.lineTo(dx + dw, dy + dh); ctx.lineTo(dx + dw + 66, dy + dh + 92); ctx.lineTo(dx - 40, dy + dh + 92);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(dx + 18, dy + 82, 6, 0, Math.PI * 2); ctx.fill();
  txt(ctx, 'UP', dx + dw / 2, dy + 40, 17, C.paper, 'center', true);
  // iron handrail
  ctx.strokeStyle = '#2e353d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(66, 430); ctx.lineTo(232, 128); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,242,248,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(66, 427); ctx.lineTo(232, 125); ctx.stroke();
  for (const f of [0.08, 0.38, 0.68, 0.95]) {
    const bx = 66 + f * 166, by = 430 - f * 302;
    ctx.strokeStyle = '#2e353d'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 52); ctx.stroke();
  }
  // a pair of waders + bucket at the stair foot
  ctx.fillStyle = '#2e3a2e';
  for (const bx of [86, 116]) { rr(ctx, bx, 500, 18, 62, 5); ctx.fill(); rr(ctx, bx - 3, 552, 32, 13, 5); ctx.fill(); }
  ctx.fillStyle = 'rgba(230,242,248,0.14)';
  for (const bx of [86, 116]) ctx.fillRect(bx + 3, 504, 4, 54);
  ctx.fillStyle = '#5e6a72';
  ctx.beginPath(); ctx.moveTo(196, 522); ctx.lineTo(242, 522); ctx.lineTo(236, 566); ctx.lineTo(202, 566); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33566b'; ctx.beginPath(); ctx.ellipse(219, 522, 23, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#39424b'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(219, 520, 23, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
}

// --------------------------------------------------------------- fuse box
function drawFusebox(ctx, F, t) {
  const x = 336, y = 132, w = 118, h = 168;
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2 + 8, 8, 0.4);
  // conduit in from the top
  ctx.fillStyle = '#2a2f36'; ctx.fillRect(x + w / 2 - 7, 92, 14, 44);
  ctx.fillStyle = '#39424b'; ctx.fillRect(x + w / 2 - 10, 126, 20, 10);
  // cabinet
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, '#4a5a52'], [0.5, '#33423c'], [1, '#1e2a26']]);
  rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = '#10181a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(230,242,248,0.12)'; ctx.fillRect(x + 4, y + 4, w - 8, 5);
  // rust weep from the bottom corners
  for (const rx of [x + 12, x + w - 18]) {
    ctx.fillStyle = 'rgba(138,74,46,0.55)';
    ctx.beginPath(); ctx.moveTo(rx, y + h - 34); ctx.lineTo(rx + 7, y + h - 34); ctx.lineTo(rx + 5, y + h + 26); ctx.lineTo(rx + 2, y + h + 26); ctx.closePath(); ctx.fill();
  }
  // warning plate
  ctx.fillStyle = '#e8c33c'; rr(ctx, x + 14, y + 12, w - 28, 44, 5); ctx.fill();
  ctx.strokeStyle = '#7a5f10'; ctx.lineWidth = 2; ctx.stroke();
  // lightning bolt
  ctx.fillStyle = '#1c1c14';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 18); ctx.lineTo(x + 18, y + 38); ctx.lineTo(x + 27, y + 38);
  ctx.lineTo(x + 21, y + 52); ctx.lineTo(x + 38, y + 32); ctx.lineTo(x + 29, y + 32);
  ctx.closePath(); ctx.fill();
  txt(ctx, 'DANGER', x + 72, y + 27, 15, '#1c1c14', 'center', true);
  txt(ctx, '240 VOLTS', x + 72, y + 45, 11.5, '#1c1c14', 'center', true);
  // three porcelain fuses in a row
  for (let i = 0; i < 3; i++) {
    const fx = x + 26 + i * 33, fy = y + 78;
    ctx.fillStyle = '#39424b'; rr(ctx, fx - 11, fy - 8, 22, 30, 4); ctx.fill();
    ctx.fillStyle = grad(ctx, fx - 7, fy, fx + 7, fy, [[0, '#f0ead8'], [1, '#b8ae94']]);
    rr(ctx, fx - 7, fy - 4, 14, 22, 6); ctx.fill();
    ctx.fillStyle = C.brass; ctx.fillRect(fx - 7, fy - 8, 14, 6); ctx.fillRect(fx - 7, fy + 15, 14, 6);
    const blown = i === 1 && !F.cellarLit;
    if (blown) {
      ctx.fillStyle = 'rgba(20,16,12,0.75)';
      ctx.beginPath(); ctx.ellipse(fx, fy + 6, 5.4, 8, 0, 0, Math.PI * 2); ctx.fill();
      txt(ctx, '✕', fx, fy + 7, 13, '#e86a4e', 'center', true);
    } else {
      ctx.strokeStyle = 'rgba(120,90,40,0.8)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(fx, fy - 2); ctx.lineTo(fx, fy + 15); ctx.stroke();
    }
  }
  txt(ctx, 'FUSES', x + w / 2, y + 112, 10, C.paperDark, 'center', true);
  // the big lever switch
  const lx = x + w / 2, ly = y + 140;
  ctx.fillStyle = '#141a1d'; rr(ctx, lx - 30, ly - 16, 60, 34, 6); ctx.fill();
  ctx.strokeStyle = '#59636c'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, 'OFF', lx - 44, ly - 8, 10, '#e86a4e', 'center', true);
  txt(ctx, 'ON', lx + 44, ly - 8, 10, '#7fe8a8', 'center', true);
  const ang = F.cellarLit ? -0.62 : 0.62;
  ctx.save(); ctx.translate(lx, ly + 2); ctx.rotate(ang);
  ctx.fillStyle = '#59636c'; rr(ctx, -4.5, -34, 9, 36, 4); ctx.fill();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, -38, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,200,0.55)'; ctx.beginPath(); ctx.arc(-3.4, -42, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(lx, ly + 2, 7, 0, Math.PI * 2); ctx.fill();
  rivets(ctx, x + 10, y + 10, w - 20, h - 20, 2, '#8a959e');
  // sparks when live
  if (F.cellarLit) {
    const rs = rng(Math.floor(t * 9) + 5);
    ctx.strokeStyle = 'rgba(160,225,255,0.95)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const sx = x + 20 + rs() * (w - 40), sy = y + 66 + rs() * 60;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (rs() - 0.5) * 22, sy + (rs() - 0.5) * 22);
      ctx.lineTo(sx + (rs() - 0.5) * 34, sy + (rs() - 0.5) * 34);
      ctx.stroke();
    }
    glow(ctx, lx, ly - 20, 60, '150,220,255', 0.35);
  }
}

// ---------------------------------------------------------------- shelves
function drawShelves(ctx, F) {
  const x = 506, w = 252;
  shadowEllipse(ctx, x + w / 2, 372, w / 2, 9, 0.35);
  for (const ux of [x, x + w - 14]) {
    woodPlanks(ctx, ux, 140, 14, 228, '#4e3620', true, 14, 41);
    ctx.strokeStyle = '#241708'; ctx.lineWidth = 2; rr(ctx, ux, 140, 14, 228, 3); ctx.stroke();
  }
  const shelfYs = [214, 292, 362];
  const tin = (tx, ty, tw, th, col, label) => {
    ctx.fillStyle = grad(ctx, tx, ty, tx + tw, ty, [[0, shade(col, 1.25)], [0.5, col], [1, shade(col, 0.62)]]);
    rr(ctx, tx, ty - th, tw, th, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(10,14,16,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = 'rgba(240,234,216,0.92)';
    ctx.fillRect(tx + 3, ty - th + 9, tw - 6, Math.min(20, th - 16));
    if (label) txt(ctx, label, tx + tw / 2, ty - th + 19, Math.min(9.5, tw / 3.4), '#3a2c16', 'center', true);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(tx + 3, ty - th + 2, 3.4, th - 5);
  };
  const jar = (jx, jy, jw, jh, fillCol) => {
    ctx.fillStyle = 'rgba(190,220,225,0.28)';
    rr(ctx, jx, jy - jh, jw, jh, 6); ctx.fill();
    ctx.fillStyle = fillCol;
    rr(ctx, jx + 3, jy - jh * 0.62, jw - 6, jh * 0.62 - 3, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(220,238,244,0.65)'; ctx.lineWidth = 1.8;
    rr(ctx, jx, jy - jh, jw, jh, 6); ctx.stroke();
    ctx.fillStyle = C.brassDark; rr(ctx, jx + 2, jy - jh - 7, jw - 4, 8, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(jx + 5, jy - 8); ctx.lineTo(jx + 5, jy - jh + 10); ctx.stroke();
  };
  // top shelf: paint tins, jars of screws
  tin(x + 22, shelfYs[0], 40, 52, '#7a3b3b', 'RED');
  tin(x + 68, shelfYs[0], 40, 52, '#e8e2d2', 'WHITE');
  jar(x + 118, shelfYs[0], 30, 46, '#6a757e');
  jar(x + 154, shelfYs[0], 30, 40, '#8a6d2b');
  tin(x + 192, shelfYs[0], 44, 58, '#2e4a5e', 'GREASE');
  // middle shelf: the wick tin (bright, centre), oil cans, rags
  tin(x + 24, shelfYs[1], 36, 46, '#3f6b4e', 'SOAP');
  jar(x + 66, shelfYs[1], 28, 42, '#a83c0c');
  // wick tin — polished brass, catches the eye
  const wx = x + 112, wy = shelfYs[1];
  glow(ctx, wx + 24, wy - 26, 56, '255,205,120', 0.35);
  ctx.fillStyle = grad(ctx, wx, wy - 52, wx + 48, wy, [[0, C.brassLight], [0.5, C.brass], [1, C.brassDark]]);
  rr(ctx, wx, wy - 52, 48, 52, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f2e7cb'; ctx.fillRect(wx + 5, wy - 42, 38, 30);
  txt(ctx, 'WICKS', wx + 24, wy - 32, 12.5, '#4a3208', 'center', true);
  txt(ctx, 'No. 4', wx + 24, wy - 18, 10, '#7a5c1e', 'center', true);
  // wick tails poking from the lid
  ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const off of [12, 24, 36]) {
    ctx.beginPath(); ctx.moveTo(wx + off, wy - 52);
    ctx.quadraticCurveTo(wx + off + 4, wy - 64, wx + off + 9, wy - 62); ctx.stroke();
  }
  tin(x + 170, shelfYs[1], 34, 50, '#8a6d2b', 'OIL');
  // folded rags
  ctx.fillStyle = '#7d8b92'; rr(ctx, x + 210, shelfYs[1] - 16, 34, 16, 5); ctx.fill();
  ctx.fillStyle = '#5d6a72'; rr(ctx, x + 213, shelfYs[1] - 30, 30, 15, 5); ctx.fill();
  ctx.fillStyle = '#9aa6ae'; rr(ctx, x + 216, shelfYs[1] - 43, 26, 14, 5); ctx.fill();
  // bottom shelf: bottles, spare chimneys, a coil of fuse wire
  for (let i = 0; i < 3; i++) {
    const bx = x + 26 + i * 34, by = shelfYs[2];
    ctx.fillStyle = ['#2e4a3a', '#4a3220', '#26343e'][i];
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.lineTo(bx, by - 34);
    ctx.bezierCurveTo(bx, by - 46, bx + 7, by - 48, bx + 7, by - 58);
    ctx.lineTo(bx + 15, by - 58);
    ctx.bezierCurveTo(bx + 15, by - 48, bx + 22, by - 46, bx + 22, by - 34);
    ctx.lineTo(bx + 22, by); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9a86a'; ctx.fillRect(bx + 7, by - 62, 8, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.30)'; ctx.fillRect(bx + 3, by - 32, 3.4, 28);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(bx + 3, by - 26, 16, 13);
  }
  // spare glass chimneys
  for (let i = 0; i < 2; i++) {
    const cx = x + 142 + i * 40, cy = shelfYs[2];
    ctx.fillStyle = 'rgba(200,230,238,0.20)';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy); ctx.bezierCurveTo(cx - 16, cy - 26, cx - 8, cy - 36, cx - 7, cy - 56);
    ctx.lineTo(cx + 7, cy - 56);
    ctx.bezierCurveTo(cx + 8, cy - 36, cx + 16, cy - 26, cx + 12, cy);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,246,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  // fuse-wire spool
  ctx.fillStyle = C.wood; rr(ctx, x + 216, shelfYs[2] - 40, 30, 40, 4); ctx.fill();
  ctx.strokeStyle = '#c9ccd2'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(x + 218, shelfYs[2] - 34 + i * 5.4); ctx.lineTo(x + 244, shelfYs[2] - 34 + i * 5.4); ctx.stroke();
  }
  txt(ctx, 'FUSE WIRE', x + 231, shelfYs[2] + 14, 8.5, C.paperDark, 'center', true);
  // shelf boards on top of contents' feet
  for (const sy of shelfYs) {
    woodPlanks(ctx, x - 4, sy, w + 8, 11, C.wood, false, 11, 43);
    ctx.fillStyle = 'rgba(255,220,170,0.15)'; ctx.fillRect(x - 4, sy, w + 8, 2.6);
    ctx.strokeStyle = '#241708'; ctx.lineWidth = 1.8; rr(ctx, x - 4, sy, w + 8, 11, 2); ctx.stroke();
  }
}

// ------------------------------------------------------------------- drum
function drawDrum(ctx, F, t) {
  const x = 826, y = 300, w = 136, h = 258;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 16, 13, 0.5);
  // body with rolled ribs
  const g = grad(ctx, x, y, x + w, y, [[0, '#3d4a44'], [0.28, '#5e7268'], [0.55, '#46564e'], [1, '#222e2a']]);
  ctx.fillStyle = g; rr(ctx, x, y + 14, w, h - 14, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(8,14,12,0.8)'; ctx.lineWidth = 2.4; ctx.stroke();
  // top ellipse + filler cap
  ctx.fillStyle = '#54665e';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 16, w / 2, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(8,14,12,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#39463f';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 16, w / 2 - 14, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.brassDark;
  ctx.beginPath(); ctx.ellipse(x + 34, y + 10, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.ellipse(x + 34, y + 8, 10, 5.4, 0, 0, Math.PI * 2); ctx.fill();
  for (const ry of [y + 74, y + 140, y + 206]) {
    ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(x + 2, ry, w - 4, 9);
    ctx.fillStyle = 'rgba(230,242,238,0.16)'; ctx.fillRect(x + 2, ry - 3, w - 4, 3.4);
  }
  // stencilled label
  ctx.fillStyle = 'rgba(232,220,192,0.92)';
  rr(ctx, x + 16, y + 92, w - 32, 62, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(70,52,26,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
  txt(ctx, 'LAMP OIL', x + w / 2, y + 112, 25, '#2c2416', 'center', true);
  txt(ctx, 'PARAFFIN · 40 GAL', x + w / 2, y + 134, 11.5, '#5a4a2e', 'center', true);
  // oil weep stains below the label
  const rw = rng(89);
  for (let i = 0; i < 7; i++) {
    const sx = x + 18 + rw() * (w - 36);
    ctx.fillStyle = `rgba(24,20,10,${0.16 + rw() * 0.2})`;
    ctx.fillRect(sx, y + 154, 4 + rw() * 7, 40 + rw() * 70);
  }
  // sight-glass tube showing the oil level
  const gx = x + w - 20;
  ctx.fillStyle = '#2a2f36'; rr(ctx, gx - 6, y + 168, 12, 76, 5); ctx.fill();
  ctx.fillStyle = 'rgba(200,230,238,0.30)'; rr(ctx, gx - 3.4, y + 172, 6.8, 68, 3); ctx.fill();
  const level = F.drumDrained ? 0.12 : 0.68;
  ctx.fillStyle = '#d88a2e';
  const lh = 68 * level;
  rr(ctx, gx - 3.4, y + 172 + (68 - lh), 6.8, lh, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,246,0.6)'; ctx.lineWidth = 1.2;
  rr(ctx, gx - 3.4, y + 172, 6.8, 68, 3); ctx.stroke();
  // tap near the base + drip + oil can beneath
  const tx = x + 40, ty = y + h - 44;
  ctx.fillStyle = C.brassDark; rr(ctx, tx - 8, ty - 8, 30, 16, 4); ctx.fill();
  ctx.fillStyle = C.brass; rr(ctx, tx + 14, ty - 4, 12, 22, 3); ctx.fill();
  ctx.fillStyle = '#7a5c1e'; ctx.fillRect(tx + 16, ty + 16, 8, 6);
  if (F.valveOn) {
    valveWheel(ctx, tx + 6, ty - 26, 17, t * 0.0);
    // thin stream of oil into the can
    ctx.strokeStyle = 'rgba(216,138,46,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx + 20, ty + 22); ctx.lineTo(tx + 20, ty + 52); ctx.stroke();
    glow(ctx, tx + 20, ty + 40, 26, '255,180,90', 0.3);
  } else {
    // bare spindle where the wheel should be — a missing part
    ctx.strokeStyle = '#8a959e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx + 6, ty - 8); ctx.lineTo(tx + 6, ty - 30); ctx.stroke();
    ctx.fillStyle = '#39424b'; ctx.fillRect(tx - 2, ty - 36, 16, 8);
    // one slow drip
    const dy = ty + 24 + ((t * 46) % 30);
    ctx.fillStyle = 'rgba(216,138,46,0.9)';
    ctx.beginPath(); ctx.ellipse(tx + 20, dy, 2.4, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // oil can waiting under the tap
  const cx = tx + 20, cy = y + h + 2;
  ctx.fillStyle = grad(ctx, cx - 20, cy - 34, cx + 20, cy, [[0, '#8a959e'], [0.5, '#5d6a72'], [1, '#39424b']]);
  ctx.beginPath();
  ctx.moveTo(cx - 19, cy); ctx.lineTo(cx - 15, cy - 26); ctx.lineTo(cx + 15, cy - 26); ctx.lineTo(cx + 19, cy);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,14,16,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#22282e'; ctx.beginPath(); ctx.ellipse(cx, cy - 27, 13, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#59636c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 15, cy - 22); ctx.lineTo(cx + 30, cy - 38); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx - 19, cy - 14, 9, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  txt(ctx, 'OIL', cx, cy - 12, 10, C.cream, 'center', true);
  // dark oil stain spreading on the flags
  ctx.fillStyle = 'rgba(16,14,8,0.55)';
  ctx.beginPath(); ctx.ellipse(x + 58, y + h + 12, 74, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120,160,190,0.20)';
  ctx.beginPath(); ctx.ellipse(x + 40, y + h + 9, 34, 5, 0, 0, Math.PI * 2); ctx.fill();
}

// ---------------------------------------------------------------- barrels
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

function drawBarrels(ctx, F, t) {
  const barrel = (x, y, w, h, seed, label) => {
    shadowEllipse(ctx, x + w / 2, y + h + 6, w / 2 + 8, 10, 0.45);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 8, y);
    ctx.bezierCurveTo(x - 8, y + h * 0.32, x - 8, y + h * 0.68, x + 8, y + h);
    ctx.lineTo(x + w - 8, y + h);
    ctx.bezierCurveTo(x + w + 8, y + h * 0.68, x + w + 8, y + h * 0.32, x + w - 8, y);
    ctx.closePath(); ctx.clip();
    woodPlanks(ctx, x - 10, y, w + 20, h, '#5e422a', true, Math.round(w / 6), seed);
    const sh = grad(ctx, x, y, x + w, y, [[0, 'rgba(0,0,0,0.5)'], [0.32, 'rgba(255,225,180,0.13)'], [0.62, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.55)']]);
    ctx.fillStyle = sh; ctx.fillRect(x - 10, y, w + 20, h);
    ctx.restore();
    ctx.strokeStyle = 'rgba(16,10,4,0.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + 8, y);
    ctx.bezierCurveTo(x - 8, y + h * 0.32, x - 8, y + h * 0.68, x + 8, y + h);
    ctx.lineTo(x + w - 8, y + h);
    ctx.bezierCurveTo(x + w + 8, y + h * 0.68, x + w + 8, y + h * 0.32, x + w - 8, y);
    ctx.closePath(); ctx.stroke();
    // top
    ctx.fillStyle = '#6e4f30';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + 2, w / 2 - 6, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,8,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(30,18,8,0.45)'; ctx.lineWidth = 1.4;
    for (const off of [-0.55, -0.2, 0.2, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(x + w / 2 + off * w, y - 7);
      ctx.lineTo(x + w / 2 + off * w, y + 11);
      ctx.stroke();
    }
    // iron hoops
    for (const f of [0.14, 0.5, 0.86]) {
      const hy = y + h * f, bulge = Math.sin(f * Math.PI) * 8;
      ctx.fillStyle = '#232a31';
      ctx.beginPath();
      ctx.moveTo(x + 4 - bulge, hy - 6); ctx.lineTo(x + w - 4 + bulge, hy - 6);
      ctx.lineTo(x + w - 4 + bulge, hy + 6); ctx.lineTo(x + 4 - bulge, hy + 6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(230,242,248,0.18)'; ctx.fillRect(x + 4 - bulge, hy - 6, w - 8 + bulge * 2, 2.4);
      rivets(ctx, x + 16 - bulge, hy, w - 32 + bulge * 2, 0, 5, '#7d8b92');
    }
    if (label) txt(ctx, label, x + w / 2, y + h * 0.34, 14, 'rgba(240,230,205,0.85)', 'center', true);
  };
  barrel(1016, 392, 104, 168, 97, 'SALT');
  barrel(1132, 416, 96, 144, 101, 'FLOUR');
  // one on its side, bung up, in front
  ctx.save(); ctx.translate(1074, 588); ctx.rotate(0.04);
  shadowEllipse(ctx, 0, 40, 92, 10, 0.45);
  ctx.fillStyle = grad(ctx, 0, -40, 0, 40, [[0, '#6e4f30'], [0.45, '#54391f'], [1, '#2c1c0e']]);
  rr(ctx, -88, -38, 176, 76, 34); ctx.fill();
  ctx.strokeStyle = 'rgba(16,10,4,0.8)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(20,12,4,0.55)'; ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(i * 24, -37); ctx.bezierCurveTo(i * 24 + 4, -12, i * 24 + 4, 12, i * 24, 37); ctx.stroke();
  }
  for (const hx of [-58, 0, 58]) {
    ctx.fillStyle = '#232a31'; ctx.fillRect(hx - 6, -39, 12, 78);
    ctx.fillStyle = 'rgba(230,242,248,0.16)'; ctx.fillRect(hx - 6, -39, 3, 78);
  }
  ctx.fillStyle = '#7a5c38'; ctx.beginPath(); ctx.arc(28, -34, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3620'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  // sacks slumped against the barrels
  for (const [sx, sy, ss] of [[990, 540, 1], [1030, 556, 0.8]]) {
    ctx.fillStyle = grad(ctx, sx, sy - 60 * ss, sx, sy + 24, [[0, '#9a8a68'], [1, '#6e6046']]);
    ctx.beginPath();
    ctx.moveTo(sx - 30 * ss, sy + 24);
    ctx.bezierCurveTo(sx - 38 * ss, sy - 18 * ss, sx - 16 * ss, sy - 44 * ss, sx, sy - 46 * ss);
    ctx.bezierCurveTo(sx + 18 * ss, sy - 44 * ss, sx + 38 * ss, sy - 16 * ss, sx + 30 * ss, sy + 24);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(50,40,22,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(sx - 12 * ss, sy - 40 * ss); ctx.lineTo(sx + 12 * ss, sy - 40 * ss); ctx.stroke();
  }
  // a loose log page tucked on top of the salt barrel
  if (!F.page4) {
    ctx.save(); ctx.translate(1070, 384); ctx.rotate(-0.16);
    shadowEllipse(ctx, 2, 19, 26, 5, 0.4);
    ctx.fillStyle = grad(ctx, 0, -18, 0, 18, [[0, '#f2e7cb'], [1, '#d8c69c']]);
    ctx.fillRect(-23, -18, 46, 36);
    ctx.strokeStyle = 'rgba(90,70,40,0.65)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(-23, -18, 46, 36);
    ctx.strokeStyle = 'rgba(50,60,90,0.65)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-17, -10 + i * 7); ctx.lineTo(13 - (i % 2) * 8, -10 + i * 7); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(176,58,46,0.85)';
    ctx.beginPath(); ctx.moveTo(23, -18); ctx.lineTo(23, -6); ctx.lineTo(11, -18); ctx.closePath(); ctx.fill();
    ctx.restore();
    glint(ctx, 1048, 368, t, 1.7);
  }
}

// ------------------------------------------------------------------ crate
function drawCrate(ctx, F) {
  const x = 306, y = 448, w = 154, h = 118;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 12, 11, 0.5);
  if (F.crateOpen) {
    // open box: dark interior, straw, lid leaning beside
    ctx.fillStyle = '#241708'; rr(ctx, x + 6, y + 16, w - 12, 40, 4); ctx.fill();
    const rs = rng(103);
    ctx.strokeStyle = '#d8b968'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 42; i++) {
      const sx = x + 14 + rs() * (w - 28), sy = y + 20 + rs() * 30;
      ctx.strokeStyle = rs() > 0.5 ? '#d8b968' : '#b8943e';
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (rs() - 0.5) * 44, sy - 6 - rs() * 16); ctx.stroke();
    }
    // something brass glinting in the straw
    glow(ctx, x + w / 2 + 18, y + 30, 40, '255,205,120', 0.55);
    ctx.fillStyle = C.brassLight;
    ctx.beginPath(); ctx.arc(x + w / 2 + 18, y + 32, 7, 0, Math.PI * 2); ctx.fill();
    woodPlanks(ctx, x, y + 44, w, h - 44, '#7a5c38', false, 26, 107);
    ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 3; rr(ctx, x, y + 44, w, h - 44, 4); ctx.stroke();
    // leaning lid with prised nails
    ctx.save(); ctx.translate(x + w + 8, y + h); ctx.rotate(0.62);
    woodPlanks(ctx, 0, -h + 22, 16, h - 22, '#8a6a42', true, 16, 109);
    ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 2.4; rr(ctx, 0, -h + 22, 16, h - 22, 3); ctx.stroke();
    ctx.restore();
    // crowbar on the floor
    ctx.strokeStyle = '#59636c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 34, y + h + 16); ctx.lineTo(x + 66, y + h + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 66, y + h + 4); ctx.lineTo(x + 80, y + h - 6); ctx.stroke();
  } else {
    woodPlanks(ctx, x, y, w, h, '#7a5c38', false, 29, 107);
    ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 4); ctx.stroke();
    // batten frame + diagonal brace
    ctx.fillStyle = 'rgba(58,40,23,0.85)';
    ctx.fillRect(x, y, w, 16); ctx.fillRect(x, y + h - 16, w, 16);
    ctx.fillRect(x, y, 16, h); ctx.fillRect(x + w - 16, y, 16, h);
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 16, y + 16, w - 32, h - 32); ctx.clip();
    ctx.strokeStyle = 'rgba(58,40,23,0.8)'; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(x + 12, y + h - 12); ctx.lineTo(x + w - 12, y + 12); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,225,180,0.14)'; ctx.fillRect(x, y, w, 4);
    // stencil
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.03);
    txt(ctx, 'FRAGILE', 0, -12, 19, 'rgba(44,32,18,0.88)', 'center', true);
    txt(ctx, 'LAMP GLASS · THIS SIDE UP ↑', 0, 12, 10.5, 'rgba(44,32,18,0.8)', 'center', true);
    ctx.restore();
    // nails, lots of them
    const rn = rng(113);
    ctx.fillStyle = '#2a2f36';
    for (let i = 0; i < 22; i++) {
      const edge = i % 4;
      const nx = edge === 0 ? x + 8 + rn() * (w - 16) : edge === 1 ? x + 8 + rn() * (w - 16) : edge === 2 ? x + 8 : x + w - 8;
      const ny = edge === 0 ? y + 8 : edge === 1 ? y + h - 8 : y + 8 + rn() * (h - 16);
      ctx.beginPath(); ctx.arc(nx, ny, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.arc(nx - 0.8, ny - 0.8, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a2f36';
    }
  }
  // smaller crate stacked behind
  woodPlanks(ctx, x - 6, y - 64, 92, 64, '#6b4f30', false, 21, 127);
  ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 2.6; rr(ctx, x - 6, y - 64, 92, 64, 4); ctx.stroke();
  ctx.fillStyle = 'rgba(58,40,23,0.85)';
  ctx.fillRect(x - 6, y - 64, 92, 12); ctx.fillRect(x - 6, y - 12, 92, 12);
  txt(ctx, 'WICKS', x + 40, y - 32, 12, 'rgba(44,32,18,0.85)', 'center', true);
}

// -------------------------------------------------------------- workbench
function drawWorkbench(ctx, F, t) {
  const x = 526, topY = 486, w = 264;
  shadowEllipse(ctx, x + w / 2, 574, w / 2 + 16, 12, 0.45);
  // pegboard with hanging tools
  ctx.fillStyle = grad(ctx, x + 10, 420, x + 10, topY, [[0, '#4a3a28'], [1, '#37291a']]);
  rr(ctx, x + 10, 418, w - 20, topY - 418, 5); ctx.fill();
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  for (let px = x + 26; px < x + w - 20; px += 22) {
    for (let py = 432; py < topY - 10; py += 20) {
      ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
  const tool = (tx, kind) => {
    ctx.save(); ctx.translate(tx, 440);
    ctx.fillStyle = '#8a959e'; ctx.beginPath(); ctx.arc(0, -6, 2.6, 0, Math.PI * 2); ctx.fill();
    if (kind === 'wrench') {
      ctx.strokeStyle = '#9aa6ae'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -2, 8, Math.PI * 0.7, Math.PI * 2.15); ctx.stroke();
    } else if (kind === 'hammer') {
      ctx.strokeStyle = '#8a6544'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 38); ctx.stroke();
      ctx.fillStyle = '#59636c'; rr(ctx, -13, -8, 26, 12, 3); ctx.fill();
    } else if (kind === 'saw') {
      ctx.fillStyle = '#b8c2c9';
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(34, 6); ctx.lineTo(34, 16); ctx.lineTo(-4, 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a2f'; rr(ctx, -16, -2, 14, 24, 5); ctx.fill();
      ctx.strokeStyle = '#7d8b92'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath(); ctx.moveTo(2 + i * 4, 17 + i * 0.2); ctx.lineTo(4 + i * 4, 21); ctx.stroke();
      }
    } else if (kind === 'pliers') {
      ctx.strokeStyle = '#9aa6ae'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, 36); ctx.lineTo(3, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 36); ctx.lineTo(-2, 6); ctx.stroke();
      ctx.strokeStyle = C.red; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-6, 36); ctx.lineTo(-3, 24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 36); ctx.lineTo(5, 24); ctx.stroke();
    } else { // screwdriver
      ctx.strokeStyle = '#9aa6ae'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 38); ctx.stroke();
      ctx.fillStyle = '#a83c2e'; rr(ctx, -5, -6, 10, 19, 4); ctx.fill();
    }
    ctx.restore();
  };
  tool(x + 44, 'wrench'); tool(x + 92, 'hammer'); tool(x + 138, 'saw');
  tool(x + 196, 'pliers'); tool(x + 232, 'driver');
  // bench top + legs + lower shelf
  woodPlanks(ctx, x, topY, w, 16, '#6b4a2f', false, 16, 131);
  ctx.fillStyle = 'rgba(255,225,180,0.16)'; ctx.fillRect(x, topY, w, 3);
  ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 2.4; rr(ctx, x, topY, w, 16, 3); ctx.stroke();
  ctx.fillStyle = '#3a2817';
  for (const lx of [x + 12, x + w - 30]) ctx.fillRect(lx, topY + 16, 18, 66);
  woodPlanks(ctx, x + 12, topY + 62, w - 24, 10, '#4e3620', false, 10, 137);
  // on the bench: vice, gear blank, oil can, mug, notebook, candle stub
  ctx.fillStyle = '#2e4a5e'; rr(ctx, x + 18, topY - 26, 34, 26, 4); ctx.fill();
  ctx.fillStyle = '#1e323e'; rr(ctx, x + 18, topY - 34, 12, 12, 3); ctx.fill(); rr(ctx, x + 40, topY - 34, 12, 12, 3); ctx.fill();
  ctx.strokeStyle = '#9aa6ae'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 52, topY - 14); ctx.lineTo(x + 78, topY - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 74, topY - 24); ctx.lineTo(x + 74, topY - 4); ctx.stroke();
  // brass gear resting on the bench (the spare, if not yet taken)
  if (!F.gearTaken) {
    gear(ctx, x + 128, topY - 16, 19, t * 0.15);
    glow(ctx, x + 128, topY - 16, 44, '255,205,120', 0.28);
  }
  // small oil can with long spout
  ctx.fillStyle = C.brass; 
  ctx.beginPath(); ctx.moveTo(x + 168, topY); ctx.lineTo(x + 173, topY - 22); ctx.lineTo(x + 189, topY - 22); ctx.lineTo(x + 194, topY); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.brassDark; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 188, topY - 20); ctx.lineTo(x + 206, topY - 40); ctx.stroke();
  // notebook + pencil
  ctx.save(); ctx.translate(x + 224, topY - 3); ctx.rotate(-0.08);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-26, -10, 52, 12);
  ctx.strokeStyle = 'rgba(90,70,40,0.6)'; ctx.lineWidth = 1.2; ctx.strokeRect(-26, -10, 52, 12);
  ctx.strokeStyle = 'rgba(50,60,90,0.65)';
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-21, -6 + i * 4.6); ctx.lineTo(16 - i * 7, -6 + i * 4.6); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#d8a03c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 196, topY - 2); ctx.lineTo(x + 228, topY - 8); ctx.stroke();
  // under-bench: toolbox, bucket of coal, coiled hose
  ctx.fillStyle = '#6e3434'; rr(ctx, x + 34, topY + 30, 76, 32, 4); ctx.fill();
  ctx.strokeStyle = '#3c1e1e'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = '#39424b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 72, topY + 30, 17, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = C.brass; rr(ctx, x + 65, topY + 40, 14, 12, 3); ctx.fill();
  ctx.fillStyle = '#39424b';
  ctx.beginPath(); ctx.moveTo(x + 140, topY + 34); ctx.lineTo(x + 182, topY + 34); ctx.lineTo(x + 176, topY + 62); ctx.lineTo(x + 146, topY + 62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14181d';
  for (const [cx, cy, cr] of [[150, 34, 9], [164, 30, 11], [174, 35, 8]]) {
    ctx.beginPath(); ctx.arc(x + cx, topY + cy, cr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#2e4a42'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(x + 222, topY + 46, 26, 17, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#3f6b5c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(x + 222, topY + 46, 17, 11, 0, 0, Math.PI * 2); ctx.stroke();

  // half-open spares drawer pulled out under the bench top
  const bx0 = x + 62, bx1 = x + 182, fx0 = x + 48, fx1 = x + 196;
  const backY = topY + 17, lipY = topY + 42, faceBot = topY + 64;
  shadowEllipse(ctx, (fx0 + fx1) / 2, faceBot + 7, (fx1 - fx0) / 2, 8, 0.45);
  // tray sides + dark interior
  ctx.fillStyle = '#54391f';
  ctx.beginPath();
  ctx.moveTo(bx0, backY); ctx.lineTo(fx0, lipY); ctx.lineTo(fx0, faceBot); ctx.lineTo(bx0, faceBot - 12);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx1, backY); ctx.lineTo(fx1, lipY); ctx.lineTo(fx1, faceBot); ctx.lineTo(bx1, faceBot - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = grad(ctx, 0, backY, 0, lipY, [[0, '#17110a'], [1, '#33241a']]);
  ctx.beginPath();
  ctx.moveTo(bx0, backY); ctx.lineTo(bx1, backY); ctx.lineTo(fx1, lipY); ctx.lineTo(fx0, lipY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,180,0.28)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(bx0, backY); ctx.lineTo(bx1, backY); ctx.stroke();

  if (!F.workbenchSearched) {
    // horseshoe magnet, red with bright pole tips
    ctx.save(); ctx.translate(x + 98, topY + 31); ctx.rotate(-0.5); ctx.scale(1, 0.72);
    ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 10; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 1); ctx.lineTo(-14, 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 1); ctx.lineTo(14, 13); ctx.stroke();
    ctx.strokeStyle = '#d8dee2'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-14, 9); ctx.lineTo(-14, 15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 9); ctx.lineTo(14, 15); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,200,0.5)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke();
    ctx.restore();
    // dry battery lying beside it
    ctx.save(); ctx.translate(x + 152, topY + 31); ctx.rotate(0.14);
    ctx.fillStyle = grad(ctx, 0, -8, 0, 8, [[0, '#2e6b6a'], [0.5, '#1d4a52'], [1, '#122a3a']]);
    rr(ctx, -19, -8, 38, 16, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(8,16,20,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = C.brass; ctx.fillRect(12, -8, 7, 16);
    ctx.fillStyle = '#d8dee2'; rr(ctx, 19, -3.4, 5, 6.8, 2); ctx.fill();
    txt(ctx, '+', -9, 0.5, 13, C.cream, 'center', true);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-16, -6, 30, 3);
    ctx.restore();
    glint(ctx, x + 84, topY + 22, t, 0.4);
    glint(ctx, x + 168, topY + 24, t, 2.9);
  }

  // drawer front + pull
  woodPlanks(ctx, fx0, lipY, fx1 - fx0, faceBot - lipY, '#6b4a2f', false, 22, 139);
  ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 2.4;
  rr(ctx, fx0, lipY, fx1 - fx0, faceBot - lipY, 3); ctx.stroke();
  ctx.fillStyle = 'rgba(255,225,180,0.18)'; ctx.fillRect(fx0, lipY, fx1 - fx0, 3);
  txt(ctx, 'SPARES', (fx0 + fx1) / 2 - 34, lipY + 12, 10.5, 'rgba(244,234,210,0.85)', 'center', true);
  ctx.strokeStyle = C.brass; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc((fx0 + fx1) / 2 + 30, lipY + 7, 11, 0.15, Math.PI - 0.15); ctx.stroke();
}

export function gear(ctx, x, y, r, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const teeth = 12;
  ctx.fillStyle = grad(ctx, -r, -r, r, r, [[0, C.brassLight], [0.55, C.brass], [1, C.brassDark]]);
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const a2 = a + (Math.PI * 2 / teeth) * 0.42;
    const a3 = a + (Math.PI * 2 / teeth) * 0.58;
    const a4 = a + (Math.PI * 2 / teeth);
    const ro = r, ri = r * 0.8;
    if (i === 0) ctx.moveTo(Math.cos(a) * ri, Math.sin(a) * ri);
    ctx.lineTo(Math.cos(a) * ro, Math.sin(a) * ro);
    ctx.lineTo(Math.cos(a2) * ro, Math.sin(a2) * ro);
    ctx.lineTo(Math.cos(a3) * ri, Math.sin(a3) * ri);
    ctx.lineTo(Math.cos(a4) * ri, Math.sin(a4) * ri);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.75)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#2a1e0c';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.brassDark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.fillStyle = '#2a1e0c';
    ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ----------------------------------------------------------------- puddle
function drawPuddle(ctx, F, t) {
  const cx = 612, cy = 596;
  // irregular water shape
  ctx.save();
  ctx.beginPath();
  const pts = [];
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const wob = 1 + 0.16 * Math.sin(a * 3 + 1.2) + 0.1 * Math.sin(a * 5);
    pts.push([cx + Math.cos(a) * 178 * wob, cy + Math.sin(a) * 27 * wob]);
  }
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i], [qx, qy] = pts[i - 1];
    ctx.quadraticCurveTo(qx, qy, (px + qx) / 2, (py + qy) / 2);
  }
  ctx.closePath();
  const g = grad(ctx, cx, cy - 30, cx, cy + 30, [[0, '#1d3a4a'], [0.55, '#122a3a'], [1, '#0a1c28']]);
  ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  // reflected bulb / lantern / grate light, shimmering
  const rx = F.cellarLit ? 640 : F.lanternLit ? 640 : 880;
  const col = F.cellarLit || F.lanternLit ? '255,200,120' : '190,220,235';
  for (let i = 0; i < 16; i++) {
    const ry = cy - 20 + i * 2.8;
    const rw2 = 14 + i * 3.4 + Math.sin(t * 3.4 + i * 1.9) * 9;
    ctx.fillStyle = `rgba(${col},${0.34 - i * 0.018})`;
    ctx.fillRect(rx - rw2 / 2 + Math.sin(t * 2.2 + i) * 4, ry, rw2, 1.9);
  }
  // reflected barrel / drum silhouettes
  ctx.fillStyle = 'rgba(6,12,16,0.5)';
  ctx.beginPath(); ctx.ellipse(cx + 250, cy + 4, 52, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 210, cy + 2, 62, 15, 0, 0, Math.PI * 2); ctx.fill();
  // drip ripples
  for (const [dx, ph] of [[1018, 0], [520, 0.45], [700, 0.75]]) {
    const cyc = ((t * 0.55 + ph) % 1);
    ctx.strokeStyle = `rgba(190,225,240,${0.55 * (1 - cyc)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(dx, cy - 4 + ph * 14, 6 + cyc * 44, 2 + cyc * 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(dx, cy - 4 + ph * 14, 3 + cyc * 24, 1 + cyc * 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(170,210,225,0.35)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(cx, cy, 182, 28, 0, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
  // wet footprints trailing from the puddle toward the stairs
  ctx.fillStyle = 'rgba(10,18,22,0.55)';
  for (let i = 0; i < 5; i++) {
    const fx = 440 - i * 52, fy = 606 + (i % 2) * 13 - i * 2;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.25);
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-13, 1, 5, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // drain grate at the puddle's right end
  const gx = 738, gy = cy + 2;
  ctx.fillStyle = '#141a1f';
  ctx.beginPath(); ctx.ellipse(gx, gy, 47, 15.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#59636c'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(gx, gy, 47, 15.5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(gx, gy, 43, 13, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#05090d'; ctx.fillRect(gx - 44, gy - 14, 88, 28);
  for (let i = -3; i <= 3; i++) {
    const barX = gx + i * 12;
    ctx.fillStyle = grad(ctx, barX - 3, 0, barX + 3, 0, [[0, '#7d8b92'], [0.5, '#39424b'], [1, '#1c2126']]);
    ctx.fillRect(barX - 3, gy - 14, 6, 28);
  }
  ctx.fillStyle = 'rgba(190,225,240,0.20)'; ctx.fillRect(gx - 44, gy - 13, 88, 4);
  ctx.restore();
  rivets(ctx, gx - 40, gy, 80, 0, 2, '#8a959e');

  if (!F.drainFished) {
    // a small tin key glinting in the water beside the grate
    const kx = 682, ky = cy + 9;
    const cyc = (t * 0.5) % 1;
    ctx.strokeStyle = `rgba(200,235,248,${0.55 * (1 - cyc)})`; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(kx + 12, ky + 2, 8 + cyc * 30, 2.4 + cyc * 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(kx, ky); ctx.rotate(-0.22);
    ctx.strokeStyle = '#c9d2d8'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 6.4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(30, 0); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(23, 0); ctx.lineTo(23, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(29, 0); ctx.lineTo(29, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 6.4, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
    ctx.restore();
    glint(ctx, kx + 30, ky - 6, t, 0.9);
  }
}

// ------------------------------------------------------------ bulb/lantern
function drawBulb(ctx, t) {
  const x = 640, topY = 92;
  const sway = Math.sin(t * 1.1) * 7;
  ctx.strokeStyle = '#14181d'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x, 44); ctx.quadraticCurveTo(x + sway * 0.4, 110, x + sway, 168); ctx.stroke();
  const bx = x + sway, by = 186;
  glow(ctx, bx, by, 230, '255,205,130', 0.55 * flicker(t, 21));
  // cage
  ctx.strokeStyle = '#2a2f36'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(bx, by, 34, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
  for (const off of [-30, -15, 0, 15, 30]) {
    ctx.beginPath();
    ctx.moveTo(bx + off * 0.5, by - 30);
    ctx.quadraticCurveTo(bx + off * 1.18, by + 6, bx + off * 0.72, by + 34);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(bx, by + 34, 24, 6, 0, 0, Math.PI * 2); ctx.stroke();
  // socket + bulb
  ctx.fillStyle = C.brassDark; rr(ctx, bx - 9, by - 44, 18, 18, 3); ctx.fill();
  ctx.fillStyle = 'rgba(255,226,170,0.92)';
  ctx.beginPath(); ctx.ellipse(bx, by + 2, 19, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
  // filament
  ctx.strokeStyle = '#ff9a3c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 8, by + 12);
  for (let i = 0; i < 4; i++) ctx.lineTo(bx - 8 + (i + 0.5) * 4, by - 2 + (i % 2) * 7);
  ctx.lineTo(bx + 8, by + 12);
  ctx.stroke();
  glow(ctx, bx, by, 70, '255,220,160', 0.8);
}

function drawFloorLantern(ctx, x, y, t) {
  shadowEllipse(ctx, x, y + 4, 34, 7, 0.5);
  ctx.strokeStyle = C.ironLight; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x, y - 74, 13, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = C.iron;
  ctx.beginPath(); ctx.moveTo(x - 18, y - 58); ctx.lineTo(x + 18, y - 58); ctx.lineTo(x + 11, y - 72); ctx.lineTo(x - 11, y - 72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,140,0.34)';
  rr(ctx, x - 16, y - 58, 32, 44, 6); ctx.fill();
  flame(ctx, x, y - 24, 0.85, t, 5);
  ctx.strokeStyle = C.iron; ctx.lineWidth = 3.4;
  rr(ctx, x - 16, y - 58, 32, 44, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 58); ctx.lineTo(x, y - 14); ctx.stroke();
  ctx.fillStyle = C.iron; rr(ctx, x - 20, y - 14, 40, 14, 4); ctx.fill();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(x + 13, y - 7, 4.6, 0, Math.PI * 2); ctx.fill();
}
