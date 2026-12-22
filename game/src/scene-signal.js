// scene-signal.js — the signal room: wireless set, chart table, keeper's safe.
// A cramped radio annex off the lamp room. Warm valve glow against the cold
// sea light through the porthole; every lock and clue readable at a glance.
import {
  C, rr, grad, radial, rng, flicker, shadowEllipse, glow, woodPlanks,
  rainStreaks, padlock, dialWheel, rivets, vignette, grainSpeckle, txt,
  shade, flame,
} from './draw-helpers.js';

export const HOTSPOTS = [
  { id: 'hatchBack',   x: 36,   y: 150, w: 150, h: 360, label: 'Hatch to the lamp room' },
  { id: 'porthole',    x: 230,  y: 96,  w: 190, h: 190, label: 'Porthole' },
  { id: 'chartTable',  x: 210,  y: 330, w: 300, h: 210, label: 'Chart table' },
  { id: 'radio',       x: 560,  y: 180, w: 340, h: 300, label: 'Wireless set' },
  { id: 'morseKey',    x: 600,  y: 500, w: 260, h: 110, label: 'Morse key' },
  { id: 'cabinet',     x: 950,  y: 120, w: 130, h: 300, label: 'Supply cabinet' },
  { id: 'safe',        x: 1100, y: 330, w: 150, h: 210, label: "Keeper's safe" },
  { id: 'signalFlags', x: 1090, y: 96,  w: 160, h: 200, label: 'Signal flags' },
];

export function hotspotVisible(S, id) { return true; }

export function draw(ctx, S, t) {
  const F = S.flags || {};

  drawShell(ctx, t);
  drawSign(ctx);
  drawFlags(ctx, t);
  drawPorthole(ctx, t);
  drawHatch(ctx, t);
  drawCabinet(ctx, F);
  drawChartTable(ctx, F, t);
  drawDesk(ctx, F, t);          // desk + wireless set + morse key + tape
  drawSafe(ctx, F, t);
  drawBulb(ctx, t);

  // warm pool from the bulb and valves, cold spill from the porthole
  glow(ctx, 505, 150, 430, '255,196,110', 0.20 * flicker(t, 47));
  if (F.batteryIn) glow(ctx, 730, 330, 340, '255,170,80', 0.22 * flicker(t, 53));
  if (F.radioTuned) glow(ctx, 730, 300, 210, '120,230,190', 0.13);
  glow(ctx, 325, 195, 240, '140,200,230', 0.10);
  vignette(ctx, 0.40);
  grainSpeckle(ctx, 211, 340, 0.04);
}

// ------------------------------------------------------------- room shell
function drawShell(ctx, t) {
  // riveted iron plate walls — this annex was bolted onto the tower
  ctx.fillStyle = grad(ctx, 0, 44, 0, 512, [[0, '#33414a'], [0.55, '#2a3841'], [1, '#1e2a32']]);
  ctx.fillRect(0, 44, 1280, 468);
  const rp = rng(223);
  for (let px = 0; px < 1280; px += 160) {
    // each plate its own tone, seams + rivet columns
    ctx.fillStyle = shade('#31424c', 0.86 + rp() * 0.3);
    ctx.fillRect(px + 2, 46, 156, 464);
    ctx.fillStyle = 'rgba(230,242,248,0.07)'; ctx.fillRect(px + 2, 46, 156, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(px, 44, 3, 468);
    for (let ry = 66; ry < 500; ry += 44) {
      for (const rx of [px + 12, px + 148]) {
        ctx.fillStyle = '#54646e';
        ctx.beginPath(); ctx.arc(rx, ry, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(rx - 1, ry - 1, 1.3, 0, Math.PI * 2); ctx.fill();
      }
    }
    // rust weeping from a seam bolt
    if (rp() > 0.4) {
      const sx = px + 12 + rp() * 130, sy = 90 + rp() * 260;
      ctx.fillStyle = `rgba(138,74,46,${0.16 + rp() * 0.2})`;
      ctx.fillRect(sx, sy, 5, 40 + rp() * 90);
      ctx.beginPath(); ctx.arc(sx + 2.5, sy, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // horizontal plate seam
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0, 298, 1280, 3);
  ctx.fillStyle = 'rgba(230,242,248,0.06)'; ctx.fillRect(0, 301, 1280, 2);
  // damp + salt bloom low on the wall
  const rd = rng(227);
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = rd() > 0.5 ? 'rgba(10,20,26,0.20)' : 'rgba(190,214,220,0.07)';
    ctx.beginPath();
    ctx.ellipse(rd() * 1280, 380 + rd() * 128, 26 + rd() * 70, 12 + rd() * 30, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // ceiling beam + conduit pipe running the length of the room
  ctx.fillStyle = C.woodDark; ctx.fillRect(0, 44, 1280, 18);
  ctx.fillStyle = 'rgba(255,220,170,0.12)'; ctx.fillRect(0, 44, 1280, 3);
  for (const bx of [180, 640, 1100]) { ctx.fillStyle = '#3a2817'; ctx.fillRect(bx, 44, 26, 34); }
  ctx.strokeStyle = '#46565f'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 82); ctx.lineTo(1286, 82); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,242,248,0.22)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-6, 78); ctx.lineTo(1286, 78); ctx.stroke();
  for (const cx of [120, 470, 820, 1170]) {
    ctx.fillStyle = '#2c383f'; rr(ctx, cx - 9, 70, 18, 26, 4); ctx.fill();
    ctx.strokeStyle = '#141c22'; ctx.lineWidth = 2; ctx.stroke();
  }
  // antenna lead-in: cable dropping from a porcelain insulator to the set
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath(); ctx.ellipse(872, 96, 10, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,80,60,0.7)'; ctx.lineWidth = 2;
  for (const oy of [-7, 0, 7]) {
    ctx.beginPath(); ctx.ellipse(872, 96 + oy, 10, 4.4, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.strokeStyle = '#1a2129'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(872, 108);
  ctx.bezierCurveTo(884, 160, 852, 196, 838, 238);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230,242,248,0.18)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(870, 108);
  ctx.bezierCurveTo(882, 160, 850, 196, 836, 238);
  ctx.stroke();
  txt(ctx, 'AERIAL', 872, 128, 10, 'rgba(240,230,205,0.55)', 'center', true);

  // skirting + floorboards converging to a vanishing point
  ctx.fillStyle = C.woodDark; ctx.fillRect(0, 494, 1280, 18);
  ctx.fillStyle = 'rgba(255,220,170,0.12)'; ctx.fillRect(0, 494, 1280, 3);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 512, 1280, 128); ctx.clip();
  ctx.fillStyle = '#4e3620'; ctx.fillRect(0, 512, 1280, 128);
  const rf = rng(229);
  for (let i = -8; i <= 24; i++) {
    const bx = i * 72 - 60, tx = 640 + (bx - 640) * 0.42;
    ctx.fillStyle = shade(C.wood, 0.74 + rf() * 0.4);
    ctx.beginPath();
    ctx.moveTo(tx, 512); ctx.lineTo(tx + 30, 512);
    ctx.lineTo(bx + 70, 640); ctx.lineTo(bx, 640); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(18,10,4,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(30,18,8,0.28)'; ctx.lineWidth = 1;
    for (let k = 0; k < 3; k++) {
      const gx = bx + 12 + rf() * 46, gtx = 640 + (gx - 640) * 0.42;
      ctx.beginPath(); ctx.moveTo(gtx, 514); ctx.lineTo(gx, 640); ctx.stroke();
    }
  }
  for (const [yy, a] of [[540, 0.35], [578, 0.45], [618, 0.55]]) {
    ctx.fillStyle = `rgba(15,8,3,${a})`; ctx.fillRect(0, yy, 1280, 3);
  }
  const pool = radial(ctx, 700, 560, 40, 640, [[0, 'rgba(255,180,90,0.20)'], [1, 'rgba(255,180,90,0)']]);
  ctx.fillStyle = pool; ctx.fillRect(0, 512, 1280, 128);
  ctx.fillStyle = grad(ctx, 0, 512, 0, 640, [[0, 'rgba(0,0,0,0.06)'], [1, 'rgba(0,0,0,0.42)']]);
  ctx.fillRect(0, 512, 1280, 128);
  ctx.restore();
  // worn runner rug in front of the desk
  ctx.fillStyle = '#5e2f33'; rr(ctx, 520, 596, 440, 34, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(30,14,14,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,168,106,0.55)'; ctx.lineWidth = 2.4;
  rr(ctx, 532, 602, 416, 22, 5); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,168,106,0.4)'; ctx.lineWidth = 1.6;
  for (let x = 556; x < 940; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 613); ctx.lineTo(x + 11, 605); ctx.lineTo(x + 22, 613); ctx.lineTo(x + 11, 621);
    ctx.closePath(); ctx.stroke();
  }
}

// ------------------------------------------------------------------- sign
function drawSign(ctx) {
  const x = 576, y = 104, w = 308, h = 52;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2, 7, 0.4);
  const g = grad(ctx, x, y, x, y + h, [[0, '#d8b968'], [0.5, '#b08d3e'], [1, '#7d6125']]);
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#4c3a12'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(76,58,18,0.75)'; ctx.lineWidth = 1.4;
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 5); ctx.stroke();
  txt(ctx, 'SIGNAL ROOM', x + w / 2, y + h / 2 + 1, 33, '#3a2a0c', 'center', true);
  rivets(ctx, x + 16, y + 13, w - 32, h - 26, 2, '#5e4716');
  // smaller enamel plate under it: the standing order, in plain sight
  ctx.fillStyle = '#e8dcc0'; rr(ctx, x + 54, y + h + 8, 200, 26, 4); ctx.fill();
  ctx.strokeStyle = '#8a6d2b'; ctx.lineWidth = 1.8; ctx.stroke();
  txt(ctx, 'KEEP WATCH · LOG EVERY CALL', x + w / 2, y + h + 21, 12.5, '#4a3208', 'center', true);
}

// ----------------------------------------------------------- signal flags
function drawFlags(ctx, t) {
  // two strings of international signal flags, swaying in the draught
  const strings = [
    { x0: 1096, y0: 104, x1: 1248, y1: 118, sag: 26 },
    { x0: 1104, y0: 196, x1: 1240, y1: 206, sag: 22 },
  ];
  const kinds = ['cross', 'stripes', 'diamond', 'circle', 'checker', 'triangle', 'band', 'quarters'];
  let ki = 0;
  for (const s of strings) {
    ctx.strokeStyle = '#a8895c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag, s.x1, s.y1);
    ctx.stroke();
    for (let i = 0; i < 4; i++, ki++) {
      const f = 0.14 + i * 0.24;
      const fx = s.x0 + (s.x1 - s.x0) * f;
      const fy = (1 - f) * (1 - f) * s.y0 + 2 * (1 - f) * f * (Math.max(s.y0, s.y1) + s.sag) + f * f * s.y1;
      const sway = Math.sin(t * 1.7 + ki * 1.9) * 0.06;
      drawFlag(ctx, fx, fy, 30, 40, kinds[ki % kinds.length], sway, ki);
    }
  }
  // the code card pinned beneath, one flag picked out in red pencil
  const cx = 1172, cy = 262;
  shadowEllipse(ctx, cx, cy + 30, 62, 6, 0.35);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.02);
  ctx.fillStyle = C.paper; rr(ctx, -58, -27, 116, 54, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(110,88,50,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
  txt(ctx, 'CODE OF SIGNALS', 0, -17, 11, '#4a3a20', 'center', true);
  const mini = ['#b03a2e', '#2e5e8c', '#e8c33c', '#3f7a4e', '#e8dcc0', '#31485e'];
  mini.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(-48 + i * 17, -8, 13, 15);
    ctx.strokeStyle = 'rgba(60,44,20,0.6)'; ctx.lineWidth = 1;
    ctx.strokeRect(-48 + i * 17, -8, 13, 15);
  });
  ctx.strokeStyle = C.red; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(-48 + 2 * 17 + 6.5, 0, 12, 13, 0, 0, Math.PI * 2); ctx.stroke();
  txt(ctx, 'N · C  =  DISTRESS', 0, 18, 11.5, '#4a3a20', 'center', true);
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, -27, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFlag(ctx, x, y, w, h, kind, sway, seed) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(sway);
  shadowEllipse(ctx, 2, h + 8, w / 2, 4, 0.25);
  ctx.save();
  // cloth with a soft wave to the hem
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, h - 4);
  ctx.quadraticCurveTo(w / 4, h + 3, 0, h - 3);
  ctx.quadraticCurveTo(-w / 4, h + 3, -w / 2, h - 4);
  ctx.closePath(); ctx.clip();
  const R = '#b03a2e', B = '#2e5e8c', Y = '#e8c33c', W = '#efe6d0', G = '#3f7a4e', K = '#232a31';
  if (kind === 'cross') {
    ctx.fillStyle = W; ctx.fillRect(-w / 2, 0, w, h);
    ctx.fillStyle = R; ctx.fillRect(-4, 0, 8, h); ctx.fillRect(-w / 2, h / 2 - 4, w, 8);
  } else if (kind === 'stripes') {
    const cols = [B, W, B, W, B];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-w / 2, (h / 5) * i, w, h / 5 + 1); });
  } else if (kind === 'diamond') {
    ctx.fillStyle = Y; ctx.fillRect(-w / 2, 0, w, h);
    ctx.fillStyle = K;
    ctx.beginPath();
    ctx.moveTo(0, 4); ctx.lineTo(w / 2 - 4, h / 2); ctx.lineTo(0, h - 4); ctx.lineTo(-w / 2 + 4, h / 2);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'circle') {
    ctx.fillStyle = R; ctx.fillRect(-w / 2, 0, w, h);
    ctx.fillStyle = W; ctx.beginPath(); ctx.arc(0, h / 2, 9, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'checker') {
    for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 3; c2++) {
      ctx.fillStyle = (r2 + c2) % 2 ? B : W;
      ctx.fillRect(-w / 2 + c2 * (w / 3), r2 * (h / 4), w / 3 + 1, h / 4 + 1);
    }
  } else if (kind === 'triangle') {
    ctx.fillStyle = G; ctx.fillRect(-w / 2, 0, w, h);
    ctx.fillStyle = Y;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'band') {
    ctx.fillStyle = W; ctx.fillRect(-w / 2, 0, w, h);
    ctx.fillStyle = B;
    ctx.save(); ctx.rotate(0.72); ctx.fillRect(-w, -6, w * 2, 12); ctx.restore();
  } else { // quarters
    ctx.fillStyle = R; ctx.fillRect(-w / 2, 0, w / 2, h / 2); ctx.fillRect(0, h / 2, w / 2, h / 2);
    ctx.fillStyle = W; ctx.fillRect(0, 0, w / 2, h / 2); ctx.fillRect(-w / 2, h / 2, w / 2, h / 2);
  }
  // cloth shading: fold shadow + top light
  ctx.fillStyle = grad(ctx, -w / 2, 0, w / 2, 0, [
    [0, 'rgba(0,0,0,0.28)'], [0.4, 'rgba(255,255,255,0.10)'], [1, 'rgba(0,0,0,0.32)'],
  ]);
  ctx.fillRect(-w / 2, 0, w, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,16,10,0.55)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, h - 4);
  ctx.quadraticCurveTo(0, h + 2, -w / 2, h - 4);
  ctx.closePath(); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- porthole
function drawPorthole(ctx, t) {
  const cx = 325, cy = 191, R = 78;
  shadowEllipse(ctx, cx, cy + R + 22, R, 9, 0.4);
  // the sea through the glass
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  const flash = (t % 13) < 0.09 || ((t % 13) > 0.18 && (t % 13) < 0.3);
  ctx.fillStyle = grad(ctx, 0, cy - R, 0, cy + R, flash
    ? [[0, '#3d6076'], [0.52, '#2a4c63'], [0.56, '#1d3d55'], [1, '#122c42']]
    : [[0, '#0a2033'], [0.52, '#12334a'], [0.56, '#0e2c42'], [1, '#081e30']]);
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  // moon + scudding cloud
  glow(ctx, cx - 38, cy - 44, 46, '205,228,245', 0.6);
  ctx.fillStyle = '#e9f0f2';
  ctx.beginPath(); ctx.arc(cx - 38, cy - 44, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(7,18,30,0.8)';
  const off = ((t * 22) % 260) - 130;
  ctx.beginPath();
  ctx.ellipse(cx + off, cy - 48, 74, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + off + 44, cy - 38, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (flash) {
    ctx.strokeStyle = 'rgba(235,245,255,0.95)'; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 46, cy - R + 6); ctx.lineTo(cx + 34, cy - 34); ctx.lineTo(cx + 44, cy - 34);
    ctx.lineTo(cx + 30, cy + 2); ctx.lineTo(cx + 52, cy - 42); ctx.lineTo(cx + 42, cy - 42);
    ctx.lineTo(cx + 54, cy - R + 6);
    ctx.stroke();
  }
  // headland + reef rocks with breaking surf
  ctx.fillStyle = '#0a2033';
  ctx.beginPath();
  ctx.moveTo(cx - R, cy + 8); ctx.lineTo(cx - 30, cy - 4); ctx.lineTo(cx + 16, cy + 6);
  ctx.lineTo(cx + R, cy + 2); ctx.lineTo(cx + R, cy + 16); ctx.lineTo(cx - R, cy + 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0c1e2c';
  ctx.beginPath();
  ctx.moveTo(cx + 18, cy + 52); ctx.lineTo(cx + 52, cy + 30); ctx.lineTo(cx + 74, cy + 54);
  ctx.lineTo(cx + 70, cy + R); ctx.lineTo(cx + 22, cy + R);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(220,240,246,${0.55 + 0.3 * Math.sin(t * 2.1)})`;
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 16, cy + 56);
  ctx.quadraticCurveTo(cx + 48, cy + 34 + Math.sin(t * 2.4) * 3, cx + 76, cy + 58);
  ctx.stroke();
  // whitecaps
  const rw = rng(233);
  for (let i = 0; i < 34; i++) {
    const wy = cy + 14 + rw() * 58, wx = cx - R + rw() * R * 2;
    const wl = 10 + rw() * 30, ph = Math.sin(t * 2.2 + i * 1.9) * 4;
    ctx.strokeStyle = `rgba(175,218,228,${0.16 + rw() * 0.4})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(wx + ph, wy);
    ctx.quadraticCurveTo(wx + ph + wl / 2, wy - 3.4, wx + ph + wl, wy);
    ctx.stroke();
  }
  // reef buoy, blinking red — the hazard the chart marks
  const bx = cx - 46, by = cy + 34 + Math.sin(t * 1.6) * 3;
  ctx.fillStyle = '#7d2a20';
  ctx.beginPath();
  ctx.moveTo(bx - 9, by + 12); ctx.lineTo(bx + 9, by + 12); ctx.lineTo(bx + 5, by - 2); ctx.lineTo(bx - 5, by - 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a1a12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx, by - 2); ctx.lineTo(bx, by - 16); ctx.stroke();
  const blink = (t % 2.4) < 0.35;
  if (blink) glow(ctx, bx, by - 19, 26, '255,90,70', 0.9);
  ctx.fillStyle = blink ? '#ff8a70' : '#8c3a2c';
  ctx.beginPath(); ctx.arc(bx, by - 19, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(225,242,248,0.5)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(bx - 14, by + 14); ctx.quadraticCurveTo(bx, by + 10, bx + 14, by + 14); ctx.stroke();
  // rain hammering the glass + runnels
  rainStreaks(ctx, t, cx - R, cy - R, R * 2, R * 2, 42, 0.4);
  const rdr = rng(239);
  ctx.fillStyle = 'rgba(200,228,240,0.55)';
  for (let i = 0; i < 26; i++) {
    const dx = cx - R + 8 + rdr() * (R * 2 - 16);
    const dy = cy - R + 8 + ((rdr() * R * 2 + t * (6 + rdr() * 14)) % (R * 2 - 16));
    ctx.beginPath(); ctx.ellipse(dx, dy, 1.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // condensation at the foot of the glass
  ctx.fillStyle = grad(ctx, 0, cy + R - 44, 0, cy + R, [[0, 'rgba(200,228,240,0)'], [1, 'rgba(200,228,240,0.22)']]);
  ctx.fillRect(cx - R, cy + R - 44, R * 2, 44);
  // glass sheen
  ctx.fillStyle = 'rgba(170,215,232,0.10)';
  ctx.beginPath();
  ctx.moveTo(cx - R + 22, cy + R - 18);
  ctx.quadraticCurveTo(cx - R + 34, cy - R + 30, cx - 8, cy - R + 14);
  ctx.quadraticCurveTo(cx - R + 52, cy, cx - R + 46, cy + R - 30);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // brass ring, dogs and bolts
  ctx.strokeStyle = grad(ctx, cx - R, cy - R, cx + R, cy + R, [[0, C.brassLight], [0.5, C.brass], [1, C.brassDark]]);
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.arc(cx, cy, R + 7, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,40,5,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, R + 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R - 1, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.31;
    const bx2 = cx + Math.cos(a) * (R + 7), by2 = cy + Math.sin(a) * (R + 7);
    ctx.fillStyle = C.brassDark;
    ctx.beginPath(); ctx.arc(bx2, by2, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,215,0.65)';
    ctx.beginPath(); ctx.arc(bx2 - 1.4, by2 - 1.4, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  // wing-nut dogs top and bottom
  for (const sgn of [-1, 1]) {
    const dy = cy + sgn * (R + 22);
    ctx.fillStyle = '#39424b'; rr(ctx, cx - 7, dy - 7, 14, 14, 3); ctx.fill();
    ctx.strokeStyle = '#59636c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 17, dy - 9); ctx.lineTo(cx + 17, dy + 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 17, dy - 9); ctx.lineTo(cx - 17, dy + 9); ctx.stroke();
  }
  txt(ctx, 'No. 3 PORT', cx, cy + R + 44, 11, 'rgba(240,230,205,0.6)', 'center', true);
}

// ------------------------------------------------------------------- hatch
function drawHatch(ctx, t) {
  const x = 48, y = 162, w = 128, h = 348;
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2 + 12, 11, 0.5);
  // frame + threshold
  ctx.fillStyle = '#1c262e'; rr(ctx, x - 10, y - 10, w + 20, h + 20, 26); ctx.fill();
  ctx.strokeStyle = '#46565f'; ctx.lineWidth = 3; ctx.stroke();
  rivets(ctx, x + 2, y + 2, w - 4, h - 4, 3, '#7d8b92');
  // the door itself, painted signal green, scuffed at the foot
  const g = grad(ctx, x, y, x + w, y, [[0, '#3d5a4c'], [0.35, '#4c6e5c'], [0.7, '#38503f'], [1, '#24382c']]);
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(8,16,12,0.85)'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(230,242,238,0.14)'; ctx.lineWidth = 2;
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 15); ctx.stroke();
  // pressed panels
  for (const py of [y + 108, y + 252]) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; rr(ctx, x + 18, py, w - 36, 96, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(230,242,238,0.12)';
    rr(ctx, x + 20, py + 2, w - 40, 92, 9); ctx.stroke();
  }
  const rs = rng(241);
  for (let i = 0; i < 22; i++) {
    ctx.strokeStyle = `rgba(16,24,20,${0.2 + rs() * 0.3})`; ctx.lineWidth = 1.6;
    const sx = x + 10 + rs() * (w - 20), sy = y + h - 60 + rs() * 52;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 14 - rs() * 28, sy - 4 - rs() * 10); ctx.stroke();
  }
  // round window: warm light from the lamp room beyond
  const wx = x + w / 2, wy = y + 58, wr = 34;
  glow(ctx, wx, wy, 74, '255,205,130', 0.4 * flicker(t, 59));
  ctx.save();
  ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, wy - wr, 0, wy + wr, [[0, '#ffe2a8'], [0.6, '#e8a84e'], [1, '#9a6420']]);
  ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
  // silhouette of the lens curve beyond the glass
  ctx.strokeStyle = 'rgba(90,52,10,0.65)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(wx + 30, wy + 6, 40, Math.PI * 0.7, Math.PI * 1.45); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(wx + 30, wy + 6, 28, Math.PI * 0.7, Math.PI * 1.45); ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,230,0.8)';
  ctx.beginPath(); ctx.ellipse(wx - 12, wy - 14, 13, 7, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = grad(ctx, wx - wr, wy - wr, wx + wr, wy + wr, [[0, C.brassLight], [1, C.brassDark]]);
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(wx, wy, wr + 3, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = C.brassDark;
    ctx.beginPath(); ctx.arc(wx + Math.cos(a) * (wr + 3), wy + Math.sin(a) * (wr + 3), 3.2, 0, Math.PI * 2); ctx.fill();
  }
  // wheel handle — the way back, unmistakable
  const hx = x + w / 2, hy = y + 196, hr = 37;
  shadowEllipse(ctx, hx + 4, hy + hr + 12, hr, 7, 0.35);
  ctx.strokeStyle = '#2c383f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,242,248,0.28)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(hx, hy, hr, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
  ctx.strokeStyle = '#39464f'; ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.cos(a) * hr, hy + Math.sin(a) * hr);
    ctx.stroke();
  }
  ctx.fillStyle = grad(ctx, hx - 13, hy - 13, hx + 13, hy + 13, [[0, C.brassLight], [1, C.brassDark]]);
  ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#241a08'; ctx.beginPath(); ctx.arc(hx, hy, 4, 0, Math.PI * 2); ctx.fill();
  // hinges + dogs
  for (const hyy of [y + 44, y + 168, y + 292]) {
    ctx.fillStyle = '#232d34'; rr(ctx, x - 14, hyy, 22, 34, 5); ctx.fill();
    ctx.strokeStyle = '#10181d'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(x - 3, hyy + 17, 4.4, 0, Math.PI * 2); ctx.fill();
  }
  // sign plate
  ctx.fillStyle = '#e8dcc0'; rr(ctx, x + 14, y + h - 52, w - 28, 38, 4); ctx.fill();
  ctx.strokeStyle = '#8a6d2b'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, '← LAMP ROOM', x + w / 2, y + h - 39, 14.5, '#4a3208', 'center', true);
  txt(ctx, 'MIND THE SILL', x + w / 2, y + h - 21, 10.5, '#7a5c22', 'center', true);
}

// ----------------------------------------------------------------- cabinet
function drawCabinet(ctx, F) {
  const x = 958, y = 128, w = 114, h = 284;
  shadowEllipse(ctx, x + w / 2, y + h + 10, w / 2 + 10, 9, 0.45);
  // carcass
  woodPlanks(ctx, x, y, w, h, '#5e4630', true, 29, 251);
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 5); ctx.stroke();
  ctx.fillStyle = grad(ctx, x - 5, y - 12, x - 5, y + 4, [[0, '#8a6544'], [1, '#5e4630']]);
  rr(ctx, x - 5, y - 12, w + 10, 16, 4); ctx.fill();
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2.2; ctx.stroke();
  // a spare valve + oil can stored on top
  ctx.fillStyle = 'rgba(184,216,220,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 26, y - 30, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,246,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#2a2f36'; rr(ctx, x + 17, y - 16, 18, 8, 2); ctx.fill();
  ctx.fillStyle = C.brassDark;
  ctx.beginPath();
  ctx.moveTo(x + 66, y - 12); ctx.lineTo(x + 88, y - 12); ctx.lineTo(x + 84, y - 34); ctx.lineTo(x + 70, y - 34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 82, y - 32); ctx.lineTo(x + 98, y - 46); ctx.stroke();

  if (F.cabinetSearched) {
    // open: shelves of tins and bottles, one shelf ransacked
    ctx.fillStyle = '#171008'; rr(ctx, x + 8, y + 10, w - 16, h - 20, 4); ctx.fill();
    const shelfYs = [y + 84, y + 158, y + 232];
    // top shelf: tins
    const tinCols = ['#8a4a2e', '#3f6b5e', '#b08d3e', '#5e4a6e'];
    tinCols.forEach((col, i) => {
      const tx = x + 16 + i * 24;
      ctx.fillStyle = grad(ctx, tx, 0, tx + 20, 0, [[0, shade(col, 0.7)], [0.4, col], [1, shade(col, 0.55)]]);
      rr(ctx, tx, shelfYs[0] - 38, 20, 38, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(20,14,8,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = 'rgba(244,234,210,0.85)'; ctx.fillRect(tx + 2, shelfYs[0] - 28, 16, 13);
      txt(ctx, ['TEA', 'OIL', 'WICK', 'SALT'][i], tx + 10, shelfYs[0] - 21, 7.5, '#4a3a20', 'center', true);
    });
    // middle shelf: bottles, one fallen
    const botCols = ['#2e5e4a', '#6e3a2e', '#31485e'];
    botCols.forEach((col, i) => {
      const bx = x + 20 + i * 26;
      ctx.fillStyle = grad(ctx, bx, 0, bx + 18, 0, [[0, shade(col, 0.65)], [0.4, col], [1, shade(col, 0.5)]]);
      rr(ctx, bx, shelfYs[1] - 40, 18, 40, 5); ctx.fill();
      ctx.fillRect(bx + 5, shelfYs[1] - 52, 8, 14);
      ctx.fillStyle = C.paperDark; rr(ctx, bx + 6, shelfYs[1] - 56, 6, 6, 2); ctx.fill();
      ctx.fillStyle = 'rgba(244,234,210,0.8)'; ctx.fillRect(bx + 2, shelfYs[1] - 28, 14, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(bx + 3, shelfYs[1] - 38, 3, 34);
    });
    ctx.save(); ctx.translate(x + 92, shelfYs[1] - 8); ctx.rotate(1.45);
    ctx.fillStyle = '#2e5e4a'; rr(ctx, -8, -18, 16, 36, 5); ctx.fill();
    ctx.fillRect(-3.5, -28, 7, 12);
    ctx.restore();
    // bottom shelf: mostly empty — a coil of wire, a rag, dust outline
    ctx.strokeStyle = '#8a6d2b'; ctx.lineWidth = 3.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(x + 34, shelfYs[2] - 12 - i * 6, 20 - i * 3, 8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#cbbd97';
    ctx.beginPath();
    ctx.moveTo(x + 66, shelfYs[2] - 2);
    ctx.bezierCurveTo(x + 72, shelfYs[2] - 18, x + 94, shelfYs[2] - 18, x + 100, shelfYs[2] - 4);
    ctx.bezierCurveTo(x + 92, shelfYs[2] + 3, x + 72, shelfYs[2] + 3, x + 66, shelfYs[2] - 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,130,90,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    // pale dust rectangle where something rectangular sat for years
    ctx.strokeStyle = 'rgba(220,205,170,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.strokeRect(x + 14, y + h - 52, 52, 34);
    ctx.setLineDash([]);
    for (const sy of shelfYs) {
      woodPlanks(ctx, x + 8, sy, w - 16, 9, '#6b4a2f', false, 9, 257);
      ctx.strokeStyle = '#33241a'; ctx.lineWidth = 1.8;
      ctx.strokeRect(x + 8, sy, w - 16, 9);
    }
    // door swung open toward the viewer, inner face with a stores list
    ctx.save();
    ctx.translate(x + w, y + 8);
    ctx.transform(1, 0.06, -0.34, 1, 0, 0);
    woodPlanks(ctx, 0, 0, 52, h - 16, '#6e5138', true, 18, 263);
    ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2.6; rr(ctx, 0, 0, 52, h - 16, 4); ctx.stroke();
    ctx.fillStyle = C.paper; rr(ctx, 8, 26, 36, 64, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(110,88,50,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
    txt(ctx, 'STORES', 26, 38, 9.5, '#4a3a20', 'center', true);
    ctx.strokeStyle = 'rgba(74,58,32,0.65)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(13, 50 + i * 8); ctx.lineTo(39 - (i % 3) * 6, 50 + i * 8); ctx.stroke();
    }
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(44, (h - 16) / 2, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    padlock(ctx, x + 18, y + h + 2, 26, true);
  } else {
    // closed door: louvres, stencil, hasp and padlock
    ctx.strokeStyle = 'rgba(20,12,5,0.65)'; ctx.lineWidth = 2.4;
    rr(ctx, x + 12, y + 14, w - 24, h - 28, 4); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,0.13)'; ctx.lineWidth = 1.6;
    rr(ctx, x + 15, y + 17, w - 30, h - 34, 4); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const ly = y + 34 + i * 15;
      ctx.fillStyle = grad(ctx, 0, ly, 0, ly + 11, [[0, '#3c2c1c'], [1, '#241a10']]);
      rr(ctx, x + 24, ly, w - 48, 10, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,230,190,0.16)'; ctx.fillRect(x + 24, ly, w - 48, 2.4);
    }
    txt(ctx, 'SUPPLIES', x + w / 2, y + 150, 19, 'rgba(244,234,210,0.92)', 'center', true);
    txt(ctx, 'VALVES · BATTERIES', x + w / 2, y + 172, 10.5, 'rgba(244,234,210,0.7)', 'center', true);
    txt(ctx, 'OIL · WICKS', x + w / 2, y + 188, 10.5, 'rgba(244,234,210,0.7)', 'center', true);
    // knob, hasp, padlock — the lock reads at screenshot size
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(x + w - 22, y + 226, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,215,0.7)'; ctx.beginPath(); ctx.arc(x + w - 24, y + 224, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#39424b'; rr(ctx, x + w - 40, y + 208, 34, 12, 3); ctx.fill();
    ctx.strokeStyle = '#141c22'; ctx.lineWidth = 1.8; ctx.stroke();
    rivets(ctx, x + w - 34, y + 214, 22, 0, 2, '#8a959e');
    padlock(ctx, x + w - 23, y + 238, 34, false);
    for (const hyy of [y + 40, y + h - 64]) {
      ctx.fillStyle = '#232d34'; rr(ctx, x - 6, hyy, 16, 28, 4); ctx.fill();
      ctx.strokeStyle = '#10181d'; ctx.lineWidth = 1.8; ctx.stroke();
    }
  }
}

// ------------------------------------------------------------- chart table
function drawChartTable(ctx, F, t) {
  const x = 222, topY = 408, w = 276;
  shadowEllipse(ctx, x + w / 2, 540, w / 2 + 16, 12, 0.5);
  // legs + lower shelf with rolled charts
  for (const lx of [x + 14, x + w - 34]) {
    woodPlanks(ctx, lx, topY + 30, 20, 104, '#5e4630', true, 20, 271);
    ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2.2;
    ctx.strokeRect(lx, topY + 30, 20, 104);
  }
  woodPlanks(ctx, x + 10, 492, w - 20, 12, '#6b4a2f', false, 12, 277);
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2; ctx.strokeRect(x + 10, 492, w - 20, 12);
  for (let i = 0; i < 3; i++) {
    const ry = 478 - i * 13, rx = x + 44 + i * 9;
    ctx.fillStyle = grad(ctx, 0, ry - 7, 0, ry + 7, [[0, '#f0e4c4'], [0.6, '#d8c69c'], [1, '#a89060']]);
    rr(ctx, rx, ry - 7, 168 - i * 16, 14, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(110,88,50,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#b03a2e'; ctx.fillRect(rx + 26, ry - 7, 7, 14);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.ellipse(rx + 168 - i * 16, ry, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(110,88,50,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // drawer front under the top, brass pull
  woodPlanks(ctx, x + 6, topY + 26, w - 12, 44, '#6e5138', false, 44, 281);
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2.4; rr(ctx, x + 6, topY + 26, w - 12, 44, 4); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,190,0.14)'; ctx.lineWidth = 1.6;
  rr(ctx, x + 14, topY + 33, w - 28, 30, 3); ctx.stroke();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + w / 2, topY + 44, 17, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = C.brassDark;
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); ctx.arc(x + w / 2 + sgn * 17, topY + 44, 4.4, 0, Math.PI * 2); ctx.fill();
  }
  txt(ctx, 'CHARTS', x + 52, topY + 48, 12, 'rgba(244,234,210,0.75)', 'center', true);

  // sloped chart board, propped toward the keeper
  ctx.save();
  ctx.translate(x + w / 2, topY + 8);
  ctx.transform(1, 0, 0, 0.92, 0, 0);
  // board + chart sheet
  shadowEllipse(ctx, 0, 30, w / 2 + 8, 10, 0.4);
  woodPlanks(ctx, -w / 2 - 8, -86, w + 16, 118, '#7a5a3c', false, 30, 283);
  ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 3; rr(ctx, -w / 2 - 8, -86, w + 16, 118, 6); ctx.stroke();
  const cw = w - 22, ch = 104;
  ctx.fillStyle = grad(ctx, -cw / 2, -80, cw / 2, 24, [[0, '#efe2c2'], [0.6, '#e2d0a8'], [1, '#c9b183']]);
  rr(ctx, -cw / 2, -80, cw, ch, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(110,88,50,0.85)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.save();
  rr(ctx, -cw / 2, -80, cw, ch, 3); ctx.clip();
  // lat/long grid
  ctx.strokeStyle = 'rgba(110,130,140,0.35)'; ctx.lineWidth = 1;
  for (let gx = -cw / 2 + 26; gx < cw / 2; gx += 26) {
    ctx.beginPath(); ctx.moveTo(gx, -80); ctx.lineTo(gx, 24); ctx.stroke();
  }
  for (let gy = -66; gy < 24; gy += 22) {
    ctx.beginPath(); ctx.moveTo(-cw / 2, gy); ctx.lineTo(cw / 2, gy); ctx.stroke();
  }
  // sea wash + soundings
  ctx.fillStyle = 'rgba(120,170,190,0.30)'; ctx.fillRect(-cw / 2, -80, cw, ch);
  const rsd = rng(293);
  ctx.fillStyle = 'rgba(60,90,110,0.75)';
  ctx.font = '9px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 22; i++) {
    ctx.fillText(String(3 + Math.floor(rsd() * 28)), -cw / 2 + 14 + rsd() * (cw - 28), -72 + rsd() * 88);
  }
  // coastline sweeping in from the left, hatched land
  ctx.fillStyle = '#d9c491';
  ctx.beginPath();
  ctx.moveTo(-cw / 2, -80);
  ctx.bezierCurveTo(-70, -74, -96, -40, -66, -22);
  ctx.bezierCurveTo(-40, -8, -58, 12, -30, 24);
  ctx.lineTo(-cw / 2, 24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6a5228'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(106,82,40,0.55)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 12; i++) {
    const hx = -cw / 2 + 6 + (i % 4) * 22, hy = -68 + Math.floor(i / 4) * 30;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 12, hy + 8); ctx.stroke();
  }
  txt(ctx, 'BLACKROCK', -cw / 2 + 44, -58, 11, '#5e4716', 'center', true);
  txt(ctx, 'HEAD', -cw / 2 + 44, -45, 11, '#5e4716', 'center', true);
  // the lighthouse mark on the point
  ctx.fillStyle = '#3a2c16';
  ctx.beginPath();
  ctx.moveTo(-64, -26); ctx.lineTo(-58, -44); ctx.lineTo(-52, -26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.amberBright; ctx.beginPath(); ctx.arc(-58, -47, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(242,176,78,0.8)'; ctx.lineWidth = 1.6;
  for (const a of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(-58, -47);
    ctx.lineTo(-58 + Math.cos(a) * 26, -47 + Math.sin(a) * 26);
    ctx.stroke();
  }
  // reef: red-circled cluster of crosses — the danger, in plain sight
  const reefX = 58, reefY = -14;
  ctx.strokeStyle = C.red; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.ellipse(reefX, reefY, 44, 27, -0.18, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(176,58,46,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(reefX, reefY, 50, 32, -0.18, 0, Math.PI * 2); ctx.stroke();
  const rr2 = rng(307);
  ctx.strokeStyle = '#7d2a20'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const kx = reefX - 32 + rr2() * 64, ky = reefY - 16 + rr2() * 32;
    ctx.beginPath();
    ctx.moveTo(kx - 4, ky - 4); ctx.lineTo(kx + 4, ky + 4);
    ctx.moveTo(kx + 4, ky - 4); ctx.lineTo(kx - 4, ky + 4);
    ctx.stroke();
  }
  txt(ctx, 'THE TEETH', reefX, reefY + 40, 12.5, C.red, 'center', true);
  txt(ctx, 'REEF — DRIES AT LOW WATER', reefX, reefY + 54, 8.5, '#7d2a20', 'center', true);
  // dashed safe-channel route bending around the reef
  ctx.strokeStyle = '#2e5e8c'; ctx.lineWidth = 2.6; ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(-46, 16);
  ctx.bezierCurveTo(0, 20, 26, 30, 84, 18);
  ctx.bezierCurveTo(112, 12, 118, -34, 104, -64);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#2e5e8c';
  ctx.beginPath();
  ctx.moveTo(104, -72); ctx.lineTo(97, -58); ctx.lineTo(111, -58);
  ctx.closePath(); ctx.fill();
  // compass rose, top right of the sheet
  const roseX = cw / 2 - 36, roseY = -56;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 ? 13 : 21;
    ctx.fillStyle = i % 2 ? 'rgba(106,82,40,0.75)' : '#5e4716';
    ctx.beginPath();
    ctx.moveTo(roseX + Math.cos(a) * len, roseY + Math.sin(a) * len);
    ctx.lineTo(roseX + Math.cos(a + 0.32) * 5, roseY + Math.sin(a + 0.32) * 5);
    ctx.lineTo(roseX + Math.cos(a - 0.32) * 5, roseY + Math.sin(a - 0.32) * 5);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(106,82,40,0.7)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(roseX, roseY, 24, 0, Math.PI * 2); ctx.stroke();
  txt(ctx, 'N', roseX, roseY - 31, 12, '#5e4716', 'center', true);
  txt(ctx, 'APPROACHES TO BLACKROCK', -18, -70, 12, '#5e4716', 'center', true);
  ctx.restore();

  // pinned note — the frequency, handwritten big and plain
  ctx.save();
  ctx.translate(-88, 2); ctx.rotate(-0.07);
  shadowEllipse(ctx, 3, 26, 46, 6, 0.3);
  ctx.fillStyle = '#f6efdb'; rr(ctx, -46, -24, 92, 50, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(110,88,50,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
  txt(ctx, 'MERIDIAN CALLS ON', 0, -13, 9.5, '#5e4a28', 'center', true);
  txt(ctx, '121.5', 0, 8, 30, C.red, 'center', true);
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, -24, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(-1.4, -25.4, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // dividers + parallel ruler resting on the chart
  ctx.strokeStyle = C.brass; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(-16, 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(30, 10); ctx.stroke();
  ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(6, -36, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(90,70,40,0.85)';
  ctx.save(); ctx.translate(24, 18); ctx.rotate(-0.1);
  rr(ctx, -58, -5, 116, 10, 3); ctx.fill();
  ctx.fillStyle = 'rgba(244,234,210,0.8)';
  for (let i = 0; i < 9; i++) ctx.fillRect(-50 + i * 12, -5, 1.8, 5);
  ctx.restore();
  ctx.restore();

  // loose page glinting on the table corner — gone once taken
  if (!F.page6) {
    ctx.save();
    ctx.translate(x + 40, topY + 40); ctx.rotate(0.16);
    shadowEllipse(ctx, 3, 24, 34, 6, 0.35);
    ctx.fillStyle = grad(ctx, -30, -22, 30, 22, [[0, '#f6efdb'], [1, '#dcc9a0']]);
    rr(ctx, -30, -22, 60, 44, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(110,88,50,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    txt(ctx, 'p. 6', 16, -13, 11, C.red, 'center', true);
    ctx.strokeStyle = 'rgba(74,58,32,0.7)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-22, -8 + i * 8);
      ctx.lineTo(20 - (i % 3) * 9, -8 + i * 8);
      ctx.stroke();
    }
    ctx.restore();
    // animated glint so the eye finds it
    const gp = 0.5 + 0.5 * Math.sin(t * 2.6);
    glow(ctx, x + 40, topY + 40, 46, '255,230,170', 0.28 + 0.3 * gp);
    ctx.strokeStyle = `rgba(255,250,225,${0.5 + 0.5 * gp})`; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    const sx = x + 62, sy = topY + 22, sl = 7 + gp * 6;
    ctx.beginPath();
    ctx.moveTo(sx - sl, sy); ctx.lineTo(sx + sl, sy);
    ctx.moveTo(sx, sy - sl); ctx.lineTo(sx, sy + sl);
    ctx.stroke();
  }
  // oil lamp on the table's right corner, lit against the cold
  const lx = x + w - 30, ly = topY + 26;
  glow(ctx, lx, ly - 34, 84, '255,180,90', 0.4 * flicker(t, 61));
  ctx.fillStyle = grad(ctx, lx - 17, ly, lx + 17, ly, [[0, C.brassDark], [0.5, C.brassLight], [1, C.brassDark]]);
  ctx.beginPath();
  ctx.moveTo(lx - 17, ly); ctx.lineTo(lx - 10, ly - 16); ctx.lineTo(lx + 10, ly - 16); ctx.lineTo(lx + 17, ly);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = 'rgba(184,216,220,0.30)';
  ctx.beginPath();
  ctx.moveTo(lx - 8, ly - 16); ctx.lineTo(lx - 5, ly - 48); ctx.lineTo(lx + 5, ly - 48); ctx.lineTo(lx + 8, ly - 16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,246,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
  flame(ctx, lx, ly - 20, 0.85, t, 61);
}

// ------------------------------------------------- desk, wireless, morse key
function drawDesk(ctx, F, t) {
  const dx = 542, dw = 392, topY = 478;
  shadowEllipse(ctx, dx + dw / 2, 622, dw / 2 + 14, 12, 0.5);
  // pedestals with drawers either side, knee hole in the middle
  for (const px of [dx + 8, dx + dw - 96]) {
    woodPlanks(ctx, px, topY + 16, 88, 118, '#5e4630', true, 30, 311);
    ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2.6; rr(ctx, px, topY + 16, 88, 118, 4); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const dy = topY + 26 + i * 37;
      ctx.strokeStyle = 'rgba(20,12,5,0.6)'; ctx.lineWidth = 2;
      rr(ctx, px + 9, dy, 70, 30, 3); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,230,190,0.12)'; ctx.lineWidth = 1.4;
      rr(ctx, px + 11, dy + 2, 66, 26, 3); ctx.stroke();
      ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(px + 44, dy + 15, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,246,215,0.7)'; ctx.beginPath(); ctx.arc(px + 42.4, dy + 13.4, 1.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(8,5,2,0.55)'; ctx.fillRect(dx + 96, topY + 16, dw - 192, 118);
  // stool tucked in the knee hole
  ctx.fillStyle = grad(ctx, 700, 566, 700, 586, [[0, '#8a6544'], [1, '#5e4630']]);
  ctx.beginPath(); ctx.ellipse(738, 574, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const [lx, ldx] of [[706, -8], [770, 8], [738, 0]]) {
    ctx.beginPath(); ctx.moveTo(lx, 582); ctx.lineTo(lx + ldx, 620); ctx.stroke();
  }
  // desktop slab with a worn leather inset
  woodPlanks(ctx, dx, topY, dw, 20, '#7a5a3c', false, 20, 313);
  ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 2.8; rr(ctx, dx, topY, dw, 20, 4); ctx.stroke();
  ctx.fillStyle = 'rgba(255,230,190,0.18)'; ctx.fillRect(dx, topY, dw, 3.4);
  ctx.fillStyle = '#3d4a3a'; rr(ctx, dx + 108, topY + 3, 210, 14, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(201,168,106,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();

  drawRadio(ctx, F, t, dx, topY);
  drawMorseKey(ctx, F, t, dx, topY);
  if (F.morseSent) drawTape(ctx, t, dx, topY);
  // headphones on their hook, right of the set
  drawHeadphones(ctx, F, 916, 300);
  // log book + pencil on the desktop, left of the key
  ctx.save(); ctx.translate(dx + 52, topY - 4); ctx.rotate(-0.05);
  shadowEllipse(ctx, 2, 8, 42, 6, 0.35);
  ctx.fillStyle = '#31485e'; rr(ctx, -42, -12, 84, 20, 3); ctx.fill();
  ctx.strokeStyle = '#1a2836'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = C.paper; rr(ctx, -38, -10, 76, 4, 2); ctx.fill();
  txt(ctx, 'WIRELESS LOG', 0, 1, 10.5, C.amberBright, 'center', true);
  ctx.restore();
  ctx.strokeStyle = '#c9a83c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(dx + 108, topY - 3); ctx.lineTo(dx + 140, topY - 9); ctx.stroke();
  ctx.fillStyle = '#2c2416';
  ctx.beginPath(); ctx.moveTo(dx + 140, topY - 9); ctx.lineTo(dx + 148, topY - 11); ctx.lineTo(dx + 141, topY - 5);
  ctx.closePath(); ctx.fill();
}

function drawRadio(ctx, F, t, dx, topY) {
  const x = 576, y = 196, w = 308, h = topY - y; // sits on the desktop
  const powered = !!F.batteryIn, tuned = !!F.radioTuned;
  shadowEllipse(ctx, x + w / 2, topY + 6, w / 2 + 10, 10, 0.5);
  // cabinet: polished mahogany, arched top rail
  const g = grad(ctx, x, y, x + w, y, [[0, '#4a2c1c'], [0.3, '#6e4230'], [0.62, '#5a3626'], [1, '#331e12']]);
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#201208'; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.16)'; ctx.lineWidth = 2;
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 10); ctx.stroke();
  // grain streaks on the cheeks
  const rg = rng(317);
  ctx.strokeStyle = 'rgba(30,16,8,0.35)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const gx = x + 12 + rg() * (w - 24);
    ctx.beginPath();
    ctx.moveTo(gx, y + 14);
    ctx.bezierCurveTo(gx + 4, y + h * 0.4, gx - 4, y + h * 0.7, gx + 2, y + h - 14);
    ctx.stroke();
  }
  // maker's plate
  ctx.fillStyle = grad(ctx, x + 84, y + 12, x + 224, y + 40, [[0, '#d8b968'], [1, '#8a6d2b']]);
  rr(ctx, x + 84, y + 12, 140, 28, 5); ctx.fill();
  ctx.strokeStyle = '#4c3a12'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, 'MARCONI · TYPE 7', x + w / 2, y + 27, 15, '#3a2a0c', 'center', true);

  // ---- the great tuning dial: 100–140, needle, tuning eye ----
  const dcx = x + w / 2, dcy = y + 118, dR = 74;
  if (powered) glow(ctx, dcx, dcy, dR + 46, tuned ? '140,235,200' : '255,190,100', 0.35 * flicker(t, 53));
  ctx.fillStyle = '#1a1208';
  ctx.beginPath(); ctx.arc(dcx, dcy, dR + 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = grad(ctx, dcx - dR, dcy - dR, dcx + dR, dcy + dR, [[0, C.brassLight], [0.5, C.brass], [1, C.brassDark]]);
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(dcx, dcy, dR + 5, 0, Math.PI * 2); ctx.stroke();
  const dialG = radial(ctx, dcx, dcy, 8, dR, powered
    ? (tuned ? [[0, '#fdf6dc'], [0.7, '#e9e4bc'], [1, '#b9bd8e']]
             : [[0, '#fdf3d0'], [0.7, '#ecd9a4'], [1, '#b3905a']])
    : [[0, '#cbbd97'], [0.7, '#a8946c'], [1, '#77643f']]);
  ctx.fillStyle = dialG;
  ctx.beginPath(); ctx.arc(dcx, dcy, dR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(76,58,18,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  // frequency scale: 100 at lower-left sweeping to 140 at lower-right
  const a0 = Math.PI * 0.78, a1 = Math.PI * 2.22;
  const freqA = (f) => a0 + ((f - 100) / 40) * (a1 - a0);
  for (let f = 100; f <= 140; f += 2) {
    const a = freqA(f), big = f % 10 === 0;
    ctx.strokeStyle = f === 120 ? C.red : '#4a3a16';
    ctx.lineWidth = big ? 3 : 1.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dcx + Math.cos(a) * (dR - 6), dcy + Math.sin(a) * (dR - 6));
    ctx.lineTo(dcx + Math.cos(a) * (dR - (big ? 18 : 12)), dcy + Math.sin(a) * (dR - (big ? 18 : 12)));
    ctx.stroke();
    if (big) {
      txt(ctx, String(f), dcx + Math.cos(a) * (dR - 31), dcy + Math.sin(a) * (dR - 31),
        16, f === 120 ? C.red : '#4a3a16', 'center', true);
    }
  }
  // red marker at 121.5 — where the Meridian calls
  const ma = freqA(121.5);
  ctx.strokeStyle = C.red; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dcx + Math.cos(ma) * (dR - 2), dcy + Math.sin(ma) * (dR - 2));
  ctx.lineTo(dcx + Math.cos(ma) * (dR - 22), dcy + Math.sin(ma) * (dR - 22));
  ctx.stroke();
  txt(ctx, '121.5', dcx + Math.cos(ma) * (dR - 44), dcy + Math.sin(ma) * (dR - 44), 13, C.red, 'center', true);
  txt(ctx, 'KILOCYCLES', dcx, dcy + 40, 11, '#6a5228', 'center', true);
  // needle: dead at rest, hunting when powered, locked on 121.5 when tuned
  let needleF = 100.6;
  if (tuned) needleF = 121.5 + Math.sin(t * 3.1) * 0.14;
  else if (powered) needleF = 112 + Math.sin(t * 0.9) * 6 + Math.sin(t * 7.7) * 0.7;
  const na = freqA(needleF);
  ctx.strokeStyle = powered ? '#8c1f14' : '#5e4a28';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dcx - Math.cos(na) * 16, dcy - Math.sin(na) * 16);
  ctx.lineTo(dcx + Math.cos(na) * (dR - 14), dcy + Math.sin(na) * (dR - 14));
  ctx.stroke();
  ctx.fillStyle = grad(ctx, dcx - 11, dcy - 11, dcx + 11, dcy + 11, [[0, C.brassLight], [1, C.brassDark]]);
  ctx.beginPath(); ctx.arc(dcx, dcy, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#241a08'; ctx.beginPath(); ctx.arc(dcx, dcy, 3.6, 0, Math.PI * 2); ctx.fill();
  // glass sheen over the dial
  ctx.fillStyle = 'rgba(230,246,250,0.13)';
  ctx.beginPath();
  ctx.moveTo(dcx - dR + 16, dcy + dR - 26);
  ctx.quadraticCurveTo(dcx - dR + 26, dcy - dR + 22, dcx - 6, dcy - dR + 12);
  ctx.quadraticCurveTo(dcx - dR + 44, dcy, dcx - dR + 38, dcy + dR - 34);
  ctx.closePath(); ctx.fill();
  // tuning eye above the dial: dark, amber, then seafoam-green when locked
  const ex = dcx, ey = y + 56;
  ctx.fillStyle = '#141c14'; rr(ctx, ex - 34, ey - 13, 68, 26, 13); ctx.fill();
  ctx.strokeStyle = C.brassDark; ctx.lineWidth = 2.4; ctx.stroke();
  if (powered) {
    const eyeCol = tuned ? '140,235,195' : '255,180,90';
    glow(ctx, ex, ey, 52, eyeCol, (tuned ? 0.65 : 0.4) * flicker(t, 67));
    const spread = tuned ? 0.16 : 0.62 + Math.sin(t * 2.3) * 0.1;
    ctx.fillStyle = tuned ? '#a8e8c8' : '#ffb45e';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10240f';
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - 28, ey - 9 * spread * 2);
    ctx.lineTo(ex - 28, ey + 9 * spread * 2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + 28, ey - 9 * spread * 2);
    ctx.lineTo(ex + 28, ey + 9 * spread * 2);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#243024';
    ctx.beginPath(); ctx.ellipse(ex, ey, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  txt(ctx, tuned ? 'SIGNAL STRONG' : powered ? 'SEARCHING…' : 'NO POWER',
    ex, ey + 24, 11, tuned ? '#9fe8c4' : powered ? C.amberBright : 'rgba(240,230,205,0.55)', 'center', true);

  // ---- valves glowing behind the grille, either side of the dial ----
  for (const sgn of [-1, 1]) {
    const vx = dcx + sgn * 118;
    ctx.fillStyle = '#160e06'; rr(ctx, vx - 30, y + 52, 60, 150, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(201,168,106,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const vy = y + 82 + i * 50;
      if (powered) glow(ctx, vx, vy, 44, '255,165,70', 0.55 * flicker(t, 71 + i * 3 + (sgn > 0 ? 1 : 0)));
      // glass envelope
      ctx.fillStyle = powered ? 'rgba(255,190,110,0.30)' : 'rgba(184,216,220,0.16)';
      ctx.beginPath(); ctx.ellipse(vx, vy, 15, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = powered ? 'rgba(255,220,170,0.75)' : 'rgba(220,240,246,0.45)';
      ctx.lineWidth = 1.6; ctx.stroke();
      // anode cage + filament
      ctx.strokeStyle = powered ? '#ffcf8a' : '#6a7a82'; ctx.lineWidth = 2;
      ctx.strokeRect(vx - 7, vy - 12, 14, 22);
      if (powered) {
        ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(vx - 4, vy + 8);
        ctx.lineTo(vx - 2, vy - 6); ctx.lineTo(vx + 2, vy + 2); ctx.lineTo(vx + 4, vy - 8);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,246,215,0.95)';
        ctx.beginPath(); ctx.ellipse(vx, vy - 2, 4.4, 8, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = '#59636c'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(vx, vy + 10); ctx.lineTo(vx, vy - 10); ctx.stroke();
      }
      ctx.fillStyle = '#2a2f36'; rr(ctx, vx - 10, vy + 19, 20, 8, 2); ctx.fill();
    }
    // grille bars over the valves
    ctx.strokeStyle = 'rgba(20,14,8,0.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const gx = vx - 22 + i * 15;
      ctx.beginPath(); ctx.moveTo(gx, y + 56); ctx.lineTo(gx, y + 198); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,220,180,0.18)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      const gx = vx - 23 + i * 15;
      ctx.beginPath(); ctx.moveTo(gx, y + 56); ctx.lineTo(gx, y + 198); ctx.stroke();
    }
  }

  // ---- lower panel: tuning wheel, switches, speaker cloth, battery bay ----
  const py = y + 218;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(ctx, x + 14, py - 8, w - 28, 62, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,180,0.14)'; ctx.lineWidth = 1.6; ctx.stroke();
  // big knurled tuning wheel, centre — the hand finds it blind
  const wx = dcx, wy = py + 24, wr = 27;
  shadowEllipse(ctx, wx + 3, wy + wr + 4, wr, 6, 0.4);
  ctx.fillStyle = grad(ctx, wx - wr, wy - wr, wx + wr, wy + wr, [[0, '#3a2c1c'], [0.5, '#241a10'], [1, '#120c06']]);
  ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(232,200,119,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const wheelA = tuned ? freqA(121.5) : powered ? t * 0.25 : 2.4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + wheelA;
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(a) * (wr - 6), wy + Math.sin(a) * (wr - 6));
    ctx.lineTo(wx + Math.cos(a) * (wr - 1), wy + Math.sin(a) * (wr - 1));
    ctx.stroke();
  }
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(wx, wy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a08'; ctx.beginPath(); ctx.arc(wx, wy, 3, 0, Math.PI * 2); ctx.fill();
  txt(ctx, 'TUNE', wx, wy + wr + 12, 11, 'rgba(244,234,210,0.85)', 'center', true);
  // smaller knobs: volume + tone
  for (const [kx, label] of [[dcx - 74, 'VOLUME'], [dcx + 74, 'TONE']]) {
    ctx.fillStyle = grad(ctx, kx - 17, py, kx + 17, py + 34, [[0, '#3a2c1c'], [1, '#120c06']]);
    ctx.beginPath(); ctx.arc(kx, py + 24, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = C.amberBright; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const ka = kx < dcx ? -2.2 : -0.9;
    ctx.beginPath();
    ctx.moveTo(kx, py + 24);
    ctx.lineTo(kx + Math.cos(ka) * 13, py + 24 + Math.sin(ka) * 13);
    ctx.stroke();
    txt(ctx, label, kx, py + 52, 10, 'rgba(244,234,210,0.8)', 'center', true);
  }
  // speaker cloth at the far left, pilot lamp at the far right
  ctx.fillStyle = '#7a5c34'; rr(ctx, x + 24, py + 2, 52, 44, 6); ctx.fill();
  ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(58,40,23,0.65)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(x + 28, py + 8 + i * 7); ctx.lineTo(x + 72, py + 8 + i * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 30 + i * 8, py + 4); ctx.lineTo(x + 30 + i * 8, py + 44); ctx.stroke();
  }
  const lampX = x + w - 50, lampY = py + 16;
  if (powered) glow(ctx, lampX, lampY, 34, F.morseSent ? '140,235,195' : '255,120,80', 0.7 * flicker(t, 73));
  ctx.fillStyle = '#2a2f36'; ctx.beginPath(); ctx.arc(lampX, lampY, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = powered ? (F.morseSent ? '#9fe8c4' : '#ff9a70') : '#4a3a30';
  ctx.beginPath(); ctx.arc(lampX, lampY, 7, 0, Math.PI * 2); ctx.fill();
  if (powered) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(lampX - 2.4, lampY - 2.4, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  txt(ctx, F.morseSent ? 'SENT' : 'POWER', lampX, lampY + 26, 10, 'rgba(244,234,210,0.85)', 'center', true);
  // battery bay slot under the panel — empty until the battery goes in
  if (!powered) {
    ctx.fillStyle = '#0d0906'; rr(ctx, x + w - 92, py + 34, 72, 20, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(232,200,119,0.55)'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]);
    ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, 'BATTERY?', x + w - 56, py + 44, 10.5, '#e8a37a', 'center', true);
  }
  // cables: earth lead + key lead trailing off the back of the set
  ctx.strokeStyle = '#1a2129'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h - 8);
  ctx.bezierCurveTo(x - 16, topY + 26, x + 60, topY + 34, x + 118, topY + 16);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w - 26, y + h - 10);
  ctx.bezierCurveTo(x + w + 30, topY + 18, x + w - 40, topY + 40, x + w - 96, topY + 30);
  ctx.stroke();
}

function drawMorseKey(ctx, F, t, dx, topY) {
  // on the desktop in front of the set, SOS card propped behind it
  const bx = 648, by = topY - 2;
  // the card: SOS in plain sight, dots and dashes big
  ctx.save(); ctx.translate(806, topY - 30); ctx.rotate(0.03);
  shadowEllipse(ctx, 3, 30, 58, 6, 0.35);
  ctx.fillStyle = '#f6efdb'; rr(ctx, -58, -30, 116, 58, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(110,88,50,0.9)'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, 'SOS', 0, -17, 19, C.red, 'center', true);
  // ··· −−− ··· drawn as marks, not type
  const marks = [0, 0, 0, 1, 1, 1, 0, 0, 0];
  let mx = -44;
  ctx.fillStyle = '#2c2416';
  for (const m of marks) {
    if (m) { rr(ctx, mx, 0, 15, 6, 3); ctx.fill(); mx += 19; }
    else { ctx.beginPath(); ctx.arc(mx + 3.5, 3, 3.6, 0, Math.PI * 2); ctx.fill(); mx += 11; }
  }
  txt(ctx, 'SEND UNTIL ANSWERED', 0, 19, 9.5, '#5e4a28', 'center', true);
  ctx.restore();
  // heavy brass base on a wooden plinth
  shadowEllipse(ctx, bx + 82, by + 8, 104, 9, 0.5);
  woodPlanks(ctx, bx - 8, by - 14, 196, 16, '#6e5138', false, 16, 331);
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2.4; rr(ctx, bx - 8, by - 14, 196, 16, 4); ctx.stroke();
  ctx.fillStyle = grad(ctx, bx, by - 26, bx, by - 12, [[0, C.brassLight], [1, C.brassDark]]);
  rr(ctx, bx + 6, by - 26, 168, 13, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  rivets(ctx, bx + 18, by - 19, 144, 0, 4, '#5e4716');
  // rear contact post + spring, centre pivot, front contact
  ctx.fillStyle = '#39424b'; rr(ctx, bx + 18, by - 52, 13, 28, 3); ctx.fill();
  ctx.strokeStyle = '#141c22'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.strokeStyle = '#9aa6ae'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const sx = bx + 40 + i * 4.4, sy = by - 30 + (i % 2 ? -5 : 5);
    i === 0 ? ctx.moveTo(sx, by - 30) : ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  ctx.fillStyle = '#39424b'; rr(ctx, bx + 84, by - 58, 15, 34, 3); ctx.fill();
  ctx.strokeStyle = '#141c22'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(bx + 91, by - 58, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#39424b'; rr(ctx, bx + 140, by - 44, 12, 20, 3); ctx.fill();
  ctx.strokeStyle = '#141c22'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#e8e8e8'; ctx.beginPath(); ctx.arc(bx + 146, by - 46, 4.4, 0, Math.PI * 2); ctx.fill();
  // the lever arm, resting up — or pressed in a sending rhythm once sent
  const press = F.morseSent ? Math.max(0, Math.sin(t * 6.4)) * 0.045 + Math.max(0, Math.sin(t * 2.1 + 1)) * 0.03 : 0;
  ctx.save();
  ctx.translate(bx + 91, by - 58); ctx.rotate(press - 0.035);
  ctx.fillStyle = grad(ctx, -70, -6, 84, 6, [[0, '#8a959e'], [0.5, '#c8d2da'], [1, '#7d8b92']]);
  rr(ctx, -70, -5, 154, 10, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,48,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#e8e8e8'; ctx.beginPath(); ctx.arc(55, 8, 4.2, 0, Math.PI * 2); ctx.fill();
  // the knob: turned ebony, skirted, made for a fist
  ctx.fillStyle = grad(ctx, 62, -34, 62, -4, [[0, '#4a3a30'], [0.55, '#241a14'], [1, '#0f0a08']]);
  ctx.beginPath();
  ctx.moveTo(48, -4);
  ctx.bezierCurveTo(50, -16, 56, -20, 58, -27);
  ctx.bezierCurveTo(60, -36, 78, -36, 80, -27);
  ctx.bezierCurveTo(82, -20, 88, -16, 90, -4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,220,0.4)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(69, -26, 11, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  ctx.restore();
  // key lead snaking across the desktop to the set
  ctx.strokeStyle = '#1a2129'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx + 24, by - 20);
  ctx.bezierCurveTo(bx - 30, by - 6, bx + 30, by + 12, bx + 96, by + 8);
  ctx.stroke();
}

function drawTape(ctx, t, dx, topY) {
  // printed paper tape spilling from the set's right cheek, pooling on the desk
  const sx = 884, sy = 392;
  ctx.save();
  ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.bezierCurveTo(sx + 44, sy + 30, sx + 18, sy + 74, sx + 52, topY - 8);
  ctx.bezierCurveTo(sx + 76, topY + 6, sx + 30, topY + 12, sx - 6, topY + 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(140,116,74,0.8)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(sx - 8, sy);
  ctx.bezierCurveTo(sx + 36, sy + 30, sx + 10, sy + 74, sx + 44, topY - 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx + 8, sy);
  ctx.bezierCurveTo(sx + 52, sy + 30, sx + 26, sy + 74, sx + 60, topY - 8);
  ctx.stroke();
  // dots and dashes printed along it: ··· −−− ··· and on
  const pts = [
    [sx + 6, sy + 16], [sx + 20, sy + 32], [sx + 30, sy + 50], [sx + 34, sy + 68],
    [sx + 44, topY - 22], [sx + 58, topY - 4], [sx + 40, topY + 6], [sx + 14, topY + 6],
  ];
  ctx.fillStyle = '#3a2c16';
  pts.forEach(([px, py], i) => {
    if (i % 3 === 1) { rr(ctx, px - 2, py - 8, 5, 15, 2.4); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.fill(); }
  });
  ctx.restore();
  glow(ctx, sx + 30, sy + 50, 70, '255,230,180', 0.18);
}

function drawHeadphones(ctx, F, hx, hy) {
  // on a wall hook beside the set; faint green shimmer once tuned
  ctx.strokeStyle = C.brass; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(hx, hy - 52, 10, Math.PI * 1.1, Math.PI * 2.05); ctx.stroke();
  ctx.fillStyle = '#2c383f'; rr(ctx, hx - 8, hy - 78, 16, 22, 4); ctx.fill();
  ctx.strokeStyle = '#141c22'; ctx.lineWidth = 1.8; ctx.stroke();
  shadowEllipse(ctx, hx, hy + 96, 44, 7, 0.35);
  // headband
  ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(hx, hy + 6, 42, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,190,0.25)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(hx, hy + 4, 42, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke();
  // ear cups, bakelite with brass rings
  for (const sgn of [-1, 1]) {
    const cx = hx + sgn * 42, cy = hy + 22;
    ctx.strokeStyle = '#39424b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, hy + 2); ctx.lineTo(cx, cy - 18); ctx.stroke();
    ctx.fillStyle = grad(ctx, cx - 20, cy - 24, cx + 20, cy + 24, [[0, '#4a3a30'], [0.5, '#241a14'], [1, '#0f0a08']]);
    ctx.beginPath(); ctx.ellipse(cx, cy, 19, 25, sgn * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = C.brass; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, 12.5, 17.5, sgn * 0.1, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#171008';
    ctx.beginPath(); ctx.ellipse(cx, cy, 9, 13.5, sgn * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,220,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy, 15, 21, sgn * 0.1, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
  }
  // cord dropping in a loop toward the desk
  ctx.strokeStyle = '#1a2129'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx - 42, hy + 44);
  ctx.bezierCurveTo(hx - 58, hy + 96, hx - 6, hy + 118, hx - 24, hy + 160);
  ctx.stroke();
  if (F.radioTuned) glow(ctx, hx, hy + 22, 74, '140,235,195', 0.16);
  txt(ctx, 'PHONES', hx, hy + 66, 10, 'rgba(240,230,205,0.55)', 'center', true);
}

// -------------------------------------------------------------------- safe
function drawSafe(ctx, F, t) {
  const x = 1108, y = 352, w = 136, h = 168;
  shadowEllipse(ctx, x + w / 2, y + h + 26, w / 2 + 14, 11, 0.55);
  // plinth it is bolted to
  woodPlanks(ctx, x - 6, y + h, w + 12, 24, '#4a3220', false, 24, 337);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.4; rr(ctx, x - 6, y + h, w + 12, 24, 4); ctx.stroke();
  rivets(ctx, x + 10, y + h + 12, w - 20, 0, 4, '#7d8b92');
  // body: deep green-black iron, gilt pinstripe
  const g = grad(ctx, x, y, x + w, y, [[0, '#22302a'], [0.32, '#33463c'], [0.66, '#283a32'], [1, '#141f1a']]);
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#0a120e'; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,168,106,0.75)'; ctx.lineWidth = 2;
  rr(ctx, x + 9, y + 9, w - 18, h - 18, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,168,106,0.35)'; ctx.lineWidth = 1.2;
  rr(ctx, x + 14, y + 14, w - 28, h - 28, 6); ctx.stroke();
  // maker's name in gilt, arched over the door
  txt(ctx, 'CHUBB & SON', x + w / 2, y + 30, 15, C.brassLight, 'center', true);
  txt(ctx, 'LONDON', x + w / 2, y + 47, 10, 'rgba(232,200,119,0.75)', 'center', true);

  if (F.safeOpen) {
    // door swung wide on its hinges, dark mouth, medal glinting inside
    ctx.fillStyle = '#0a0f0c'; rr(ctx, x + 20, y + 58, w - 40, h - 78, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(201,168,106,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    glow(ctx, x + w / 2, y + 112, 76, '255,205,120', 0.22);
    // shelf with a log book + deed packet
    ctx.fillStyle = '#1c2a22'; ctx.fillRect(x + 24, y + 104, w - 48, 7);
    ctx.fillStyle = '#5e2c2c'; rr(ctx, x + 30, y + 78, 34, 26, 3); ctx.fill();
    ctx.strokeStyle = '#331616'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = C.paper; rr(ctx, x + 33, y + 81, 28, 4, 2); ctx.fill();
    txt(ctx, 'LOG', x + 47, y + 95, 9.5, C.amberBright, 'center', true);
    ctx.fillStyle = '#d8c69c'; rr(ctx, x + 74, y + 84, 40, 20, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(110,88,50,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = C.red; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x + 94, y + 84); ctx.lineTo(x + 94, y + 104); ctx.stroke();
    // the medal on its ribbon — the prize, unless already taken
    if (!F.medalTaken) {
      const mx = x + w / 2, my = y + 140;
      ctx.fillStyle = '#31485e';
      ctx.beginPath();
      ctx.moveTo(mx - 13, y + 112); ctx.lineTo(mx - 3, y + 112); ctx.lineTo(mx, my - 12);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b03a2e';
      ctx.beginPath();
      ctx.moveTo(mx + 13, y + 112); ctx.lineTo(mx + 3, y + 112); ctx.lineTo(mx, my - 12);
      ctx.closePath(); ctx.fill();
      const gp = 0.5 + 0.5 * Math.sin(t * 3.0);
      glow(ctx, mx, my, 44 + gp * 14, '255,220,140', 0.4 + 0.3 * gp);
      ctx.fillStyle = grad(ctx, mx - 16, my - 16, mx + 16, my + 16, [[0, '#f4dc96'], [0.5, '#d8b968'], [1, '#9a7a34']]);
      ctx.beginPath(); ctx.arc(mx, my, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6a5228'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.strokeStyle = 'rgba(106,82,40,0.8)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(mx, my, 11.5, 0, Math.PI * 2); ctx.stroke();
      // tiny lighthouse stamped on the medal
      ctx.fillStyle = '#6a5228';
      ctx.beginPath();
      ctx.moveTo(mx - 4, my + 8); ctx.lineTo(mx - 2, my - 6); ctx.lineTo(mx + 2, my - 6); ctx.lineTo(mx + 4, my + 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff2cf'; ctx.beginPath(); ctx.arc(mx, my - 8, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,250,225,${0.55 + 0.45 * gp})`; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      const sl = 6 + gp * 6;
      ctx.beginPath();
      ctx.moveTo(mx + 13 - sl, my - 12); ctx.lineTo(mx + 13 + sl, my - 12);
      ctx.moveTo(mx + 13, my - 12 - sl); ctx.lineTo(mx + 13, my - 12 + sl);
      ctx.stroke();
    } else {
      txt(ctx, 'EMPTY', x + w / 2, y + 140, 12, 'rgba(240,230,205,0.5)', 'center', true);
    }
    // the open door, edge-on at the left, bolts proud
    ctx.save();
    ctx.translate(x + 16, y + 54);
    ctx.transform(1, 0.05, -0.42, 1, 0, 0);
    ctx.fillStyle = grad(ctx, -52, 0, 0, 0, [[0, '#1a2820'], [1, '#33463c']]);
    rr(ctx, -52, 0, 52, h - 70, 7); ctx.fill();
    ctx.strokeStyle = '#0a120e'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(201,168,106,0.6)'; ctx.lineWidth = 1.8;
    rr(ctx, -45, 8, 38, h - 86, 5); ctx.stroke();
    for (const by of [22, 58, 94]) {
      ctx.fillStyle = '#8a959e'; rr(ctx, -8, by, 14, 11, 3); ctx.fill();
      ctx.strokeStyle = '#39424b'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(-38, (h - 70) / 2, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else {
    // closed: three number dials in a row + T-handle — the lock, plain as day
    const vals = F.safeDials || [0, 0, 0];
    txt(ctx, 'THREE NUMBERS', x + w / 2, y + 68, 11, 'rgba(244,234,210,0.8)', 'center', true);
    for (let i = 0; i < 3; i++) {
      dialWheel(ctx, x + 34 + i * 34, y + 100, 15, vals[i]);
    }
    // T-handle below the dials
    const hx = x + w / 2, hy = y + 140;
    shadowEllipse(ctx, hx + 3, hy + 20, 34, 6, 0.4);
    ctx.fillStyle = grad(ctx, hx - 13, hy - 13, hx + 13, hy + 13, [[0, C.brassLight], [1, C.brassDark]]);
    ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,5,0.85)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = '#39424b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - 30, hy); ctx.lineTo(hx + 30, hy); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,242,248,0.3)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(hx - 30, hy - 2.6); ctx.lineTo(hx + 30, hy - 2.6); ctx.stroke();
    for (const sgn of [-1, 1]) {
      ctx.fillStyle = grad(ctx, hx + sgn * 30 - 8, hy - 8, hx + sgn * 30 + 8, hy + 8, [[0, '#5a646e'], [1, '#232a31']]);
      ctx.beginPath(); ctx.arc(hx + sgn * 30, hy, 8.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#10161c'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ctx.fillStyle = '#241a08'; ctx.beginPath(); ctx.arc(hx, hy, 3.8, 0, Math.PI * 2); ctx.fill();
    // hinge barrels on the right edge
    for (const hyy of [y + 66, y + 118]) {
      ctx.fillStyle = '#1a2820'; rr(ctx, x + w - 6, hyy, 15, 30, 5); ctx.fill();
      ctx.strokeStyle = '#0a120e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(x + w + 1, hyy + 15, 3.8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// -------------------------------------------------------------------- bulb
function drawBulb(ctx, t) {
  const bx = 505, by = 148;
  const sway = Math.sin(t * 0.9) * 7;
  // cord from the ceiling beam, swinging a little with the tower's motion
  ctx.strokeStyle = '#1a2129'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx, 60);
  ctx.quadraticCurveTo(bx + sway * 0.4, 104, bx + sway, by - 34);
  ctx.stroke();
  const gx = bx + sway;
  // enamel shade, green outside, white inside
  shadowEllipse(ctx, gx, by + 62, 56, 8, 0.3);
  ctx.fillStyle = grad(ctx, gx - 52, by - 36, gx + 52, by + 6, [[0, '#2e5244'], [0.45, '#3f6b5e'], [1, '#1e3830']]);
  ctx.beginPath();
  ctx.moveTo(gx - 14, by - 36);
  ctx.bezierCurveTo(gx - 34, by - 22, gx - 50, by - 6, gx - 54, by + 6);
  ctx.lineTo(gx + 54, by + 6);
  ctx.bezierCurveTo(gx + 50, by - 6, gx + 34, by - 22, gx + 14, by - 36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(8,18,14,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#eef0e2';
  ctx.beginPath(); ctx.ellipse(gx, by + 6, 54, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,70,60,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#2a2f36'; rr(ctx, gx - 9, by - 46, 18, 13, 3); ctx.fill();
  ctx.strokeStyle = '#10161c'; ctx.lineWidth = 1.8; ctx.stroke();
  // the bulb itself, flickering as the storm worries the wiring
  const f = flicker(t, 47);
  glow(ctx, gx, by + 22, 150, '255,205,130', 0.55 * f);
  ctx.fillStyle = `rgba(255,232,180,${0.75 + 0.25 * f})`;
  ctx.beginPath(); ctx.ellipse(gx, by + 24, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,140,60,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.strokeStyle = '#c97a1e'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx - 6, by + 12);
  ctx.lineTo(gx - 3, by + 26); ctx.lineTo(gx + 3, by + 18); ctx.lineTo(gx + 6, by + 12);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.ellipse(gx - 6, by + 16, 4, 7, -0.4, 0, Math.PI * 2); ctx.fill();
  // light cone down onto the chart table's edge
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = grad(ctx, gx, by + 10, gx, 470, [
    [0, `rgba(255,214,150,${0.13 * f})`], [1, 'rgba(255,214,150,0)'],
  ]);
  ctx.beginPath();
  ctx.moveTo(gx - 40, by + 10); ctx.lineTo(gx + 40, by + 10);
  ctx.lineTo(gx + 190, 470); ctx.lineTo(gx - 190, 470);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
