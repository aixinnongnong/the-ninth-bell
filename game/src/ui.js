// ui.js — all HUD / overlay drawing for THE NINTH BELL.
// Canvas 1280x720: top bar y0..44, room y44..640, inventory y640..720.
// Button geometry lives in constants shared by the draw code and the
// exported hit-test helpers, so what you see is exactly what you click.

import { ITEMS, CLUES, OBJECTIVES, INTRO, ENDING } from './story.js';

// ---------------------------------------------------------------- palette
const C = {
  ink: '#0d1b26', inkSoft: '#132635', inkPanel: 'rgba(13,27,38,0.92)',
  amber: '#f2b04e', brass: '#c9973f', brassDark: '#7d5a22',
  paper: '#e8dcc0', paperDim: '#cbbd9c', seafoam: '#7fd8c0',
  seafoamDim: '#3f8f7a', red: '#d96a55', iron: '#5a6a72',
  silver: '#c8d2d6', wood: '#6b4a2f', woodDark: '#46301e',
  line: 'rgba(232,220,192,0.22)', faint: 'rgba(232,220,192,0.08)',
};
export const W = 1280, H = 720, TOP_H = 44, ROOM_BOTTOM = 640;
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

// Top-bar buttons (exact hit boxes, shared with main.js).
export const BUTTONS = [
  { id: 'notebook', x: 1010, y: 7, w: 110, h: 30 },
  { id: 'hint', x: 1130, y: 7, w: 90, h: 30 },
];
// Inventory geometry.
export const INV = { x: 148, y: 648, slot: 64, gap: 8 };
// Overlay panel geometry.
const KEYPAD = { x: 455, y: 118, w: 370, h: 478 };
const DIAL = { x: 340, y: 138, w: 600, h: 438 };
const SYMBOLS = { x: 340, y: 148, w: 600, h: 418 };
const NOTEBOOK = { x: 238, y: 78, w: 804, h: 546 };
const LOGBOOK = { x: 188, y: 98, w: 904, h: 508 };

// ---------------------------------------------------------------- helpers
function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad); ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad); ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad); ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad); ctx.closePath();
}
function fillRR(ctx, x, y, w, h, r, fill, stroke, lineWidth = 1) {
  rr(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}
function circ(ctx, x, y, r, fill, stroke, lineWidth = 1.5) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}
// Polyline through [x,y,...] points; optionally closed + filled.
function path(ctx, pts, stroke, lineWidth = 2, fill = null) {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}
function text(ctx, str, x, y, size, color, align = 'left', font = FONT, weight = '') {
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
// Split text into lines that fit maxW at the ctx's current font.
function wrapLines(ctx, str, maxW) {
  const words = String(str ?? '').split(/\s+/).filter(Boolean);
  const lines = []; let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}
// Draw wrapped text at the ctx's current font/align; returns y below it.
export function wrapText(ctx, str, x, y, maxW, lineH) {
  const lines = wrapLines(ctx, str, maxW);
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineH));
  return y + lines.length * lineH;
}
// Shrink the font until str fits maxW (down to a floor), then draw it.
function fitText(ctx, str, x, y, maxW, size, color, align = 'center', font = FONT, weight = '') {
  let s = size;
  ctx.font = `${weight} ${s}px ${font}`.trim();
  while (ctx.measureText(str).width > maxW && s > 11) {
    s -= 1; ctx.font = `${weight} ${s}px ${font}`.trim();
  }
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function mmss(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
// story.js tables may be maps or arrays; normalise defensively.
function lookup(table, id) {
  if (!table) return null;
  if (Array.isArray(table)) return table.find((e) => e && e.id === id) || null;
  return table[id] || null;
}
export function itemName(id) {
  const it = lookup(ITEMS, id);
  if (it && typeof it === 'object' && it.name) return it.name;
  if (typeof it === 'string') return it;
  return String(id).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (ch) => ch.toUpperCase());
}
function objectiveText(S) {
  const o = Array.isArray(OBJECTIVES) ? OBJECTIVES[S.objective] : lookup(OBJECTIVES, S.objective);
  if (!o) return 'Escape!';
  return typeof o === 'string' ? o : (o.text || o.title || 'Escape!');
}
function linesOf(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data.map(String);
  if (typeof data === 'string') return data.split('\n');
  if (Array.isArray(data.lines)) return data.lines.map(String);
  if (data.text) return String(data.text).split('\n');
  return [];
}
function titleOf(data, fallback) {
  return (data && typeof data === 'object' && !Array.isArray(data) && data.title) || fallback;
}
function drawBellGlyph(ctx, cx, cy, r, color) {
  ctx.save(); ctx.fillStyle = color;
  circ(ctx, cx, cy - r * 0.55, r * 0.28, color);
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.75, cy + r * 0.55);
  ctx.quadraticCurveTo(cx - r * 0.55, cy - r * 0.7, cx, cy - r * 0.7);
  ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.7, cx + r * 0.75, cy + r * 0.55);
  ctx.lineTo(cx + r * 0.95, cy + r * 0.8); ctx.lineTo(cx - r * 0.95, cy + r * 0.8);
  ctx.closePath(); ctx.fill();
  circ(ctx, cx, cy + r, r * 0.24, color);
  ctx.restore();
}

// ---------------------------------------------------------------- top bar
export function drawTopBar(ctx, S, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, TOP_H);
  grad.addColorStop(0, '#16293a'); grad.addColorStop(1, C.ink);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, TOP_H);
  ctx.fillStyle = C.brassDark; ctx.fillRect(0, TOP_H - 2, W, 2);
  drawBellGlyph(ctx, 30, 22, 11, C.amber);
  text(ctx, 'THE NINTH BELL', 50, 23, 19, C.paper, 'left', SERIF, 'bold');
  ctx.fillStyle = 'rgba(242,176,78,0.5)'; ctx.fillRect(238, 10, 1, 24);
  text(ctx, '◆', 262, 23, 11, C.seafoam);
  fitText(ctx, objectiveText(S), 575, 23, 610, 16, C.paper, 'center', FONT, '600');
  text(ctx, mmss(S.elapsed), 992, 23, 18, C.amber, 'right', FONT, 'bold');
  for (const b of BUTTONS) {
    const active = S.overlay && S.overlay.type === b.id;
    fillRR(ctx, b.x, b.y, b.w, b.h, 15,
      active ? 'rgba(242,176,78,0.28)' : 'rgba(232,220,192,0.07)',
      active ? C.amber : C.line, 1.2);
    text(ctx, b.id === 'notebook' ? '✎ NOTEBOOK' : '✦ HINT',
      b.x + b.w / 2, b.y + b.h / 2 + 1, 13, active ? C.amber : C.paper, 'center', FONT, 'bold');
  }
  const nClues = (S.clues || []).length; // clue-count badge on notebook button
  if (nClues > 0) {
    const b = BUTTONS[0];
    circ(ctx, b.x + b.w - 2, b.y + 2, 9, C.seafoam);
    text(ctx, String(nClues), b.x + b.w - 2, b.y + 3, 11, C.ink, 'center', FONT, 'bold');
  }
}

// ---------------------------------------------------------------- item icons
// Each icon is drawn centred on (cx, cy) inside roughly an s×s box,
// authored on a 48px grid and scaled to fit.
function drawItemIcon(ctx, id, cx, cy, s, S, t) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 48, s / 48);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (id) {
    case 'brassKey': case 'cellarKey': case 'tinKey': {
      const col = id === 'brassKey' ? C.amber : id === 'cellarKey' ? '#8fa3ab' : C.silver;
      ctx.scale(id === 'cellarKey' ? 1.12 : id === 'tinKey' ? 0.82 : 1,
                id === 'cellarKey' ? 1.12 : id === 'tinKey' ? 0.82 : 1);
      ctx.rotate(-0.6);
      circ(ctx, -11, 0, 8, null, col, 4.5);
      path(ctx, [-3, 0, 19, 0], col, 4.5);
      path(ctx, [12, 0, 12, 8], col, 4); path(ctx, [19, 0, 19, 10], col, 4);
      if (id === 'cellarKey') path(ctx, [15.5, 0, 15.5, 5], col, 4); // extra ward
      break;
    }
    case 'screwdriver': {
      ctx.rotate(0.7);
      fillRR(ctx, -20, -6, 20, 12, 5, C.red);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(-16, -6, 3, 12); ctx.fillRect(-10, -6, 3, 12);
      ctx.fillStyle = C.silver; ctx.fillRect(0, -2.2, 17, 4.4);
      path(ctx, [17, -3.4, 22, 0, 17, 3.4], null, 1, C.silver);
      break;
    }
    case 'logbook': {
      fillRR(ctx, -15, -19, 30, 38, 3, '#5d3b2a', C.woodDark, 1.5);
      ctx.fillStyle = C.paper; ctx.fillRect(-11, -15, 22, 30);
      for (let i = 0; i < 5; i++)
        path(ctx, [-8, -9 + i * 6, 8 - (i % 2) * 4, -9 + i * 6], C.paperDim, 1.6);
      drawBellGlyph(ctx, 0, -13.5, 4.5, C.brass);
      ctx.fillStyle = C.brass; ctx.fillRect(11, -4, 5, 8); // clasp
      break;
    }
    case 'matches': {
      fillRR(ctx, -18, -9, 36, 20, 2, '#8a5a33', C.woodDark, 1.5);
      ctx.fillStyle = C.paper; ctx.fillRect(-18, -9, 36, 9);
      text(ctx, 'MATCHES', 0, -4.5, 6.5, C.red, 'center', FONT, 'bold');
      path(ctx, [-6, 11, 8, -14], '#d9b380', 2.4);
      circ(ctx, 8.6, -15, 3.2, C.red);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-18, 7, 36, 4); // striker
      break;
    }
    case 'lantern': {
      const lit = !!(S.flags && S.flags.lanternLit);
      if (lit) {
        const flicker = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
        const glow = ctx.createRadialGradient(0, 2, 2, 0, 2, 30 * flicker);
        glow.addColorStop(0, 'rgba(255,196,92,0.75)');
        glow.addColorStop(1, 'rgba(255,196,92,0)');
        circ(ctx, 0, 2, 30 * flicker, glow);
      }
      ctx.strokeStyle = C.iron; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, -17, 6, Math.PI, 0); ctx.stroke(); // handle
      path(ctx, [-11, -11, 11, -11, 8, -16, -8, -16], null, 1, '#33454f'); // cap
      fillRR(ctx, -12, 13, 24, 6, 2, '#33454f'); // base
      fillRR(ctx, -9, -11, 18, 24, 3, lit ? '#ffd98a' : 'rgba(160,190,200,0.35)');
      if (lit) { // flame
        ctx.fillStyle = '#ff9d3c'; ctx.beginPath(); ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(4.5, 2, 0, 8); ctx.quadraticCurveTo(-4.5, 2, 0, -6);
        ctx.fill(); circ(ctx, 0, 4, 2.4, '#fff3c4');
      }
      ctx.strokeStyle = '#33454f'; ctx.lineWidth = 2;
      ctx.strokeRect(-9, -11, 18, 24);
      path(ctx, [-9, -11, 9, 13], '#33454f', 2);
      path(ctx, [9, -11, -9, 13], '#33454f', 2);
      break;
    }
    case 'fuse': {
      ctx.rotate(0.5);
      const grad = ctx.createLinearGradient(0, -8, 0, 8);
      grad.addColorStop(0, '#e8f0f2'); grad.addColorStop(0.5, '#9fb6bd');
      grad.addColorStop(1, '#6d868f');
      fillRR(ctx, -16, -8, 32, 16, 7, grad, '#4c6068', 1.2);
      ctx.fillStyle = C.brass;
      ctx.fillRect(-20, -6, 5, 12); ctx.fillRect(15, -6, 5, 12);
      path(ctx, [-11, 0, -4, -3.5, 3, 3.5, 11, 0], C.red, 2); // filament
      break;
    }
    case 'oilCan': case 'oilCanFull': {
      const full = id === 'oilCanFull';
      const body = full ? '#7a8b4f' : '#5d6a72';
      ctx.fillStyle = body; ctx.beginPath();
      ctx.moveTo(-13, 18); ctx.lineTo(-13, -4);
      ctx.quadraticCurveTo(-13, -12, -4, -13); ctx.lineTo(6, -13);
      ctx.quadraticCurveTo(13, -12, 13, -4); ctx.lineTo(13, 18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      path(ctx, [8, -12, 19, -21], body, 4.5); // spout
      circ(ctx, 20, -22, 3, C.brass);
      ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-14, 2, 6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
      if (full) { // oil drop
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(5, 3, 0, 7); ctx.quadraticCurveTo(-5, 3, 0, -6); ctx.fill();
      } else text(ctx, 'OIL', 0, 4, 8, 'rgba(232,220,192,0.75)', 'center', FONT, 'bold');
      break;
    }
    case 'valveWheel': {
      circ(ctx, 0, 0, 16, null, C.red, 5);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        path(ctx, [0, 0, Math.cos(a) * 16, Math.sin(a) * 16], C.red, 4);
      }
      circ(ctx, 0, 0, 5.5, '#8c3a2b'); circ(ctx, 0, 0, 2.2, C.silver);
      break;
    }
    case 'gear': {
      ctx.fillStyle = C.brass; ctx.beginPath();
      const teeth = 9;
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2, step = (Math.PI * 2) / teeth;
        const pts = [[a, 14.5], [a + 0.10, 19], [a + 0.30, 19], [a + 0.40, 14.5], [a + step, 14.5]];
        for (const [ang, r] of pts) {
          const px = Math.cos(ang) * r, py = Math.sin(ang) * r;
          if (i === 0 && ang === a) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.brassDark; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.globalCompositeOperation = 'destination-out';
      circ(ctx, 0, 0, 6, '#000');
      ctx.globalCompositeOperation = 'source-over';
      circ(ctx, 0, 0, 6, null, C.brassDark, 1.4);
      circ(ctx, 0, 0, 10.5, null, 'rgba(125,90,34,0.6)', 1.4);
      break;
    }
    case 'wick': {
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = '#d9c9a3'; ctx.lineWidth = 4; ctx.beginPath();
        ctx.ellipse(0, 8 - i * 7, 14 - i * 2.5, 6, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = '#b8a67e'; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(11, -8); ctx.quadraticCurveTo(18, -16, 13, -21); ctx.stroke();
      circ(ctx, 13, -21, 2.4, '#3a2c1c');
      break;
    }
    case 'lensCloth': {
      ctx.fillStyle = '#9fc6bd'; ctx.beginPath(); ctx.moveTo(-16, -12);
      ctx.quadraticCurveTo(-4, -19, 8, -13); ctx.quadraticCurveTo(19, -8, 15, 4);
      ctx.quadraticCurveTo(12, 16, -2, 17); ctx.quadraticCurveTo(-16, 17, -17, 4);
      ctx.quadraticCurveTo(-18, -5, -16, -12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.seafoamDim; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(63,143,122,0.55)'; ctx.beginPath();
      ctx.moveTo(-14, -2); ctx.quadraticCurveTo(0, 4, 14, -3);
      ctx.moveTo(-11, 8); ctx.quadraticCurveTo(0, 13, 11, 7); ctx.stroke();
      break;
    }
    case 'crank': {
      path(ctx, [-17, 12, -17, -6, 6, -6], C.iron, 5);
      fillRR(ctx, 6, -12, 15, 12, 5, C.wood, C.woodDark, 1.4); // grip
      circ(ctx, -17, 14, 5, C.silver); circ(ctx, -17, 14, 2, C.ink);
      break;
    }
    case 'flare': {
      ctx.rotate(0.45);
      fillRR(ctx, -6, -4, 12, 24, 3, C.red, '#8c3a2b', 1.4);
      ctx.fillStyle = C.paper; ctx.fillRect(-6, 2, 12, 8);
      text(ctx, '!', 0, 6.5, 9, C.red, 'center', FONT, 'bold');
      ctx.fillStyle = '#8c3a2b'; ctx.fillRect(-6, -9, 12, 5); // cap
      ctx.strokeStyle = '#d9c9a3'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(0, -9); ctx.quadraticCurveTo(5, -15, 9, -13); ctx.stroke();
      break;
    }
    case 'rope': {
      for (let i = 0; i < 3; i++) circ(ctx, 0, 1, 16 - i * 5, null, '#b08d57', 4.2);
      ctx.strokeStyle = '#8f7143'; ctx.lineWidth = 3.4; ctx.beginPath();
      ctx.moveTo(13, 10); ctx.quadraticCurveTo(21, 16, 17, 21); ctx.stroke();
      break;
    }
    default: { // unknown item: labelled parcel
      fillRR(ctx, -14, -12, 28, 24, 3, C.wood, C.woodDark, 1.5);
      path(ctx, [-14, 0, 14, 0], C.paperDim, 2);
      path(ctx, [0, -12, 0, 12], C.paperDim, 2);
      text(ctx, '?', 0, 1, 14, C.paper, 'center', SERIF, 'bold');
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- inventory
export function invSlotAt(S, x, y) {
  const items = S.items || [];
  for (let i = 0; i < items.length; i++) {
    const sx = INV.x + i * (INV.slot + INV.gap);
    if (x >= sx && x < sx + INV.slot && y >= INV.y && y < INV.y + INV.slot) return items[i];
  }
  return null;
}
export function drawInventory(ctx, S, t, hoverId) {
  const grad = ctx.createLinearGradient(0, ROOM_BOTTOM, 0, H);
  grad.addColorStop(0, C.inkSoft); grad.addColorStop(1, C.ink);
  ctx.fillStyle = grad; ctx.fillRect(0, ROOM_BOTTOM, W, H - ROOM_BOTTOM);
  ctx.fillStyle = C.brassDark; ctx.fillRect(0, ROOM_BOTTOM, W, 2);
  text(ctx, 'INVENTORY', 22, ROOM_BOTTOM + 30, 13, C.paperDim, 'left', FONT, 'bold');
  text(ctx, S.selected ? 'click a place to use it' : 'click an item, then a place',
    22, ROOM_BOTTOM + 52, 11, 'rgba(203,189,156,0.6)');
  const items = S.items || [];
  const slotCount = Math.max(12, items.length);
  for (let i = 0; i < slotCount; i++) {
    const sx = INV.x + i * (INV.slot + INV.gap);
    if (sx + INV.slot > W - 8) break;
    const id = items[i];
    const selected = id && S.selected === id;
    const hovered = id && hoverId === id && !selected;
    fillRR(ctx, sx, INV.y, INV.slot, INV.slot, 9,
      selected ? 'rgba(242,176,78,0.20)' : id ? 'rgba(232,220,192,0.06)' : C.faint,
      selected ? C.amber : hovered ? C.seafoam : C.line, selected ? 2.4 : 1.2);
    if (selected) { // pulsing outer ring
      ctx.strokeStyle = `rgba(242,176,78,${(0.45 + 0.3 * Math.sin(t * 4)).toFixed(3)})`;
      ctx.lineWidth = 2; rr(ctx, sx - 3, INV.y - 3, INV.slot + 6, INV.slot + 6, 11); ctx.stroke();
    }
    if (id) drawItemIcon(ctx, id, sx + INV.slot / 2, INV.y + INV.slot / 2, 50, S, t);
  }
  const labelId = S.selected || hoverId; // name label above the bar
  if (labelId && items.includes(labelId)) {
    const cx = INV.x + items.indexOf(labelId) * (INV.slot + INV.gap) + INV.slot / 2;
    const name = itemName(labelId);
    ctx.font = `bold 14px ${FONT}`;
    const w = ctx.measureText(name).width + 26;
    const lx = Math.max(8, Math.min(W - w - 8, cx - w / 2));
    fillRR(ctx, lx, ROOM_BOTTOM - 34, w, 26, 13, C.inkPanel,
      S.selected === labelId ? C.amber : C.seafoamDim, 1.2);
    text(ctx, name, lx + w / 2, ROOM_BOTTOM - 20, 14,
      S.selected === labelId ? C.amber : C.paper, 'center', FONT, 'bold');
  }
}

// ---------------------------------------------------------------- toasts
function toast(ctx, str, bottomY, border, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `15px ${FONT}`;
  const lines = wrapLines(ctx, str, 800);
  const w = Math.min(844, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44);
  const h = lines.length * 21 + 18;
  const x = (W - w) / 2, y = bottomY - h;
  fillRR(ctx, x, y, w, h, 10, C.inkPanel, C.line, 1);
  ctx.fillStyle = border; ctx.fillRect(x, y + 8, 4, h - 16);
  ctx.fillStyle = C.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((line, i) => ctx.fillText(line, W / 2 + 2, y + 19 + i * 21));
  ctx.restore();
  return h;
}
export function drawMessage(ctx, S, t) {
  let bottom = ROOM_BOTTOM - 8;
  if (S.hintText) {
    let alpha = 1;
    if (S.hintAt) {
      const age = performance.now() - S.hintAt;
      if (age > 9000) alpha = Math.max(0, 1 - (age - 9000) / 1500);
    }
    if (alpha > 0) bottom -= toast(ctx, `✦ ${S.hintText}`, bottom, C.seafoam, alpha) + 8;
  }
  if (S.message) {
    let alpha = 1;
    if (S.messageAt && !S.overlay) { // fade after 6s unless an overlay is open
      const age = performance.now() - S.messageAt;
      if (age > 6000) alpha = Math.max(0, 1 - (age - 6000) / 1200);
    }
    if (alpha > 0) toast(ctx, S.message, bottom, C.amber, alpha);
  }
}
export function drawHoverLabel(ctx, label, x, y) {
  if (!label) return;
  ctx.save(); ctx.font = `600 13px ${FONT}`;
  const w = ctx.measureText(label).width + 20, h = 24;
  let lx = x + 16, ly = y - h - 10;
  if (lx + w > W - 6) lx = x - w - 14;
  if (ly < TOP_H + 4) ly = y + 18;
  fillRR(ctx, lx, ly, w, h, 12, C.inkPanel, C.line, 1);
  text(ctx, label, lx + w / 2, ly + h / 2 + 1, 13, C.paper, 'center', FONT, '600');
  ctx.restore();
}

// ---------------------------------------------------------------- overlays
function dim(ctx, alpha = 0.66) {
  ctx.fillStyle = `rgba(5,12,18,${alpha})`;
  ctx.fillRect(0, TOP_H, W, ROOM_BOTTOM - TOP_H);
}
function panel(ctx, p, fill = C.inkPanel, stroke = C.brassDark) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 8;
  fillRR(ctx, p.x, p.y, p.w, p.h, 16, fill, stroke, 2);
  ctx.restore();
}
function closeButton(p) { return { x: p.x + p.w - 46, y: p.y + 12, w: 34, h: 34 }; }
function drawClose(ctx, p, dark = false) {
  const b = closeButton(p);
  fillRR(ctx, b.x, b.y, b.w, b.h, 17,
    dark ? 'rgba(70,48,30,0.12)' : 'rgba(232,220,192,0.08)',
    dark ? 'rgba(70,48,30,0.45)' : C.line, 1.2);
  path(ctx, [b.x + 11, b.y + 11, b.x + b.w - 11, b.y + b.h - 11],
    dark ? C.woodDark : C.paper, 2.4);
  path(ctx, [b.x + b.w - 11, b.y + 11, b.x + 11, b.y + b.h - 11],
    dark ? C.woodDark : C.paper, 2.4);
}

// --- keypad ---------------------------------------------------------------
export function keypadButtons() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];
  const bw = 96, bh = 60, gapX = 14, gapY = 12;
  const startX = KEYPAD.x + (KEYPAD.w - (3 * bw + 2 * gapX)) / 2;
  const out = keys.map((key, i) => ({
    key, x: startX + (i % 3) * (bw + gapX),
    y: KEYPAD.y + 168 + Math.floor(i / 3) * (bh + gapY), w: bw, h: bh,
  }));
  out.push({ key: 'close', ...closeButton(KEYPAD) });
  return out;
}
function drawKeypad(ctx, S, t) {
  dim(ctx);
  const p = KEYPAD;
  const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, '#3a4c55'); grad.addColorStop(0.5, '#26363f');
  grad.addColorStop(1, '#1a2831');
  panel(ctx, p, grad, C.brass);
  for (const [sx, sy] of [[p.x + 18, p.y + 18], [p.x + p.w - 18, p.y + 18],
                          [p.x + 18, p.y + p.h - 18], [p.x + p.w - 18, p.y + p.h - 18]]) {
    circ(ctx, sx, sy, 6, C.brass);
    path(ctx, [sx - 4, sy, sx + 4, sy], C.brassDark, 1.6);
  }
  text(ctx, 'LAMP ROOM DOOR', p.x + p.w / 2, p.y + 42, 21, C.amber, 'center', SERIF, 'bold');
  text(ctx, 'four digits · keeper’s code', p.x + p.w / 2, p.y + 68, 13, C.paperDim, 'center');
  const entry = String(S.overlay.entry ?? '');
  fillRR(ctx, p.x + 55, p.y + 86, p.w - 110, 56, 9, '#0a141c', C.brassDark, 1.6);
  for (let i = 0; i < 4; i++) {
    const cx = p.x + p.w / 2 + (i - 1.5) * 52;
    if (entry[i]) text(ctx, entry[i], cx, p.y + 115, 32, C.seafoam, 'center', FONT, 'bold');
    else {
      const blink = i === entry.length && Math.sin(t * 4) > 0;
      circ(ctx, cx, p.y + 114, 6, blink ? C.amber : 'rgba(127,216,192,0.35)');
    }
  }
  for (const b of keypadButtons()) {
    if (b.key === 'close') continue;
    const isEnter = b.key === 'enter', isClear = b.key === 'clear';
    fillRR(ctx, b.x, b.y, b.w, b.h, 10,
      isEnter ? 'rgba(127,216,192,0.20)' : 'rgba(232,220,192,0.07)',
      isEnter ? C.seafoamDim : C.line, 1.2);
    text(ctx, isEnter ? 'ENT' : isClear ? 'CLR' : b.key, b.x + b.w / 2, b.y + b.h / 2 + 1,
      isEnter || isClear ? 16 : 24,
      isEnter ? C.seafoam : isClear ? C.red : C.paper, 'center', FONT, 'bold');
  }
  drawClose(ctx, p);
}

// --- dial lock ------------------------------------------------------------
export function dialButtons() {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const cx = DIAL.x + DIAL.w / 2 + (i - 1) * 168;
    out.push({ action: `up${i}`, x: cx - 42, y: DIAL.y + 96, w: 84, h: 36 });
    out.push({ action: `down${i}`, x: cx - 42, y: DIAL.y + 282, w: 84, h: 36 });
  }
  out.push({ action: 'open', x: DIAL.x + DIAL.w / 2 - 95, y: DIAL.y + 342, w: 190, h: 52 });
  out.push({ action: 'close', ...closeButton(DIAL) });
  return out;
}
function drawDial(ctx, S, t) {
  dim(ctx);
  const p = DIAL;
  panel(ctx, p);
  text(ctx, 'WARDROBE LOCK', p.x + p.w / 2, p.y + 44, 22, C.amber, 'center', SERIF, 'bold');
  text(ctx, 'three brass wheels · what did the keeper count?',
    p.x + p.w / 2, p.y + 72, 13.5, C.paperDim, 'center');
  const dials = S.overlay.dials || [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const cx = p.x + p.w / 2 + (i - 1) * 168;
    const wy = p.y + 140, wh = 134;
    const v = ((dials[i] % 10) + 10) % 10;
    fillRR(ctx, cx - 56, wy, 112, wh, 12, '#0a141c', C.brassDark, 1.8);
    text(ctx, String((v + 9) % 10), cx, wy + 26, 24, 'rgba(232,220,192,0.28)', 'center', SERIF, 'bold');
    text(ctx, String((v + 1) % 10), cx, wy + wh - 26, 24, 'rgba(232,220,192,0.28)', 'center', SERIF, 'bold');
    fillRR(ctx, cx - 40, wy + wh / 2 - 32, 80, 64, 8, 'rgba(242,176,78,0.14)', C.amber, 1.6);
    text(ctx, String(v), cx, wy + wh / 2 + 2, 48, C.amber, 'center', SERIF, 'bold');
    for (let k = 0; k < 5; k++) { // knurling ticks
      const ty = wy + 14 + k * ((wh - 28) / 4);
      path(ctx, [cx - 56, ty, cx - 48, ty], 'rgba(201,151,63,0.5)', 2);
      path(ctx, [cx + 48, ty, cx + 56, ty], 'rgba(201,151,63,0.5)', 2);
    }
  }
  for (const b of dialButtons()) {
    if (b.action === 'close') continue;
    if (b.action === 'open') {
      fillRR(ctx, b.x, b.y, b.w, b.h, 26, 'rgba(242,176,78,0.22)', C.amber, 1.8);
      text(ctx, 'OPEN', b.x + b.w / 2, b.y + b.h / 2 + 1, 19, C.amber, 'center', FONT, 'bold');
    } else {
      fillRR(ctx, b.x, b.y, b.w, b.h, 10, 'rgba(232,220,192,0.07)', C.line, 1.2);
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      if (b.action.startsWith('up'))
        path(ctx, [cx, cy - 8, cx - 11, cy + 7, cx + 11, cy + 7], null, 1, C.paper);
      else path(ctx, [cx, cy + 8, cx - 11, cy - 7, cx + 11, cy - 7], null, 1, C.paper);
    }
  }
  drawClose(ctx, p);
}

// --- symbol lock ----------------------------------------------------------
const SYMBOL_NAMES = ['sun', 'moon', 'wave', 'star'];
export function drawSymbolGlyph(ctx, sym, cx, cy, r, color) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.14); ctx.lineCap = 'round';
  if (sym === 'sun') {
    circ(ctx, 0, 0, r * 0.45, color);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      path(ctx, [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62,
                 Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95], color, ctx.lineWidth);
    }
  } else if (sym === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(r * 0.55, 0,
      Math.cos(Math.PI * 0.35) * r * 0.8, Math.sin(Math.PI * 0.35) * r * 0.8);
    ctx.closePath(); ctx.fill();
  } else if (sym === 'wave') {
    for (const dy of [-r * 0.38, 0, r * 0.38]) {
      ctx.beginPath();
      for (let x = -r; x <= r; x += 2) {
        const y = dy + Math.sin((x / r) * Math.PI * 1.6) * r * 0.22;
        if (x === -r) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (sym === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r * 0.92 : r * 0.4;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export function symbolButtons() {
  const out = [], size = 84, gap = 20;
  const startX = SYMBOLS.x + (SYMBOLS.w - (4 * size + 3 * gap)) / 2;
  SYMBOL_NAMES.forEach((sym, i) =>
    out.push({ sym, x: startX + i * (size + gap), y: SYMBOLS.y + 218, w: size, h: size }));
  out.push({ sym: 'clear', x: SYMBOLS.x + SYMBOLS.w / 2 - 70, y: SYMBOLS.y + 330, w: 140, h: 44 });
  out.push({ sym: 'close', ...closeButton(SYMBOLS) });
  return out;
}
function drawSymbols(ctx, S, t) {
  dim(ctx);
  const p = SYMBOLS;
  panel(ctx, p);
  text(ctx, 'TOOLBOX', p.x + p.w / 2, p.y + 44, 22, C.amber, 'center', SERIF, 'bold');
  text(ctx, 'press four symbols, in the keeper’s order',
    p.x + p.w / 2, p.y + 72, 13.5, C.paperDim, 'center');
  const entry = S.overlay.entry || [];
  const size = 84, gap = 20;
  const startX = p.x + (p.w - (4 * size + 3 * gap)) / 2;
  for (let i = 0; i < 4; i++) {
    const sx = startX + i * (size + gap), sy = p.y + 96;
    fillRR(ctx, sx, sy, size, size, 12, '#0a141c',
      entry[i] ? C.amber : C.line, entry[i] ? 2 : 1.2);
    if (entry[i]) drawSymbolGlyph(ctx, entry[i], sx + size / 2, sy + size / 2, 26, C.amber);
    else {
      const blink = i === entry.length && Math.sin(t * 4) > 0;
      text(ctx, '?', sx + size / 2, sy + size / 2 + 2, 30,
        blink ? C.seafoam : 'rgba(232,220,192,0.3)', 'center', SERIF, 'bold');
    }
  }
  for (const b of symbolButtons()) {
    if (b.sym === 'close') continue;
    if (b.sym === 'clear') {
      fillRR(ctx, b.x, b.y, b.w, b.h, 22, 'rgba(232,220,192,0.07)', C.line, 1.2);
      text(ctx, 'CLEAR', b.x + b.w / 2, b.y + b.h / 2 + 1, 15, C.paper, 'center', FONT, 'bold');
    } else {
      fillRR(ctx, b.x, b.y, b.w, b.h, 12, 'rgba(232,220,192,0.06)', C.line, 1.2);
      drawSymbolGlyph(ctx, b.sym, b.x + b.w / 2, b.y + b.h / 2 - 6, 24, C.seafoam);
      text(ctx, b.sym.toUpperCase(), b.x + b.w / 2, b.y + b.h - 13, 10.5,
        C.paperDim, 'center', FONT, 'bold');
    }
  }
  drawClose(ctx, p);
}

// --- notebook -------------------------------------------------------------
export function notebookButtons() {
  return [{ action: 'close', ...closeButton(NOTEBOOK) }];
}
function drawNotebook(ctx, S, t) {
  dim(ctx);
  const p = NOTEBOOK;
  panel(ctx, p, C.paper, C.woodDark);
  ctx.strokeStyle = 'rgba(90,120,140,0.25)'; ctx.lineWidth = 1;
  for (let y = p.y + 108; y < p.y + p.h - 24; y += 26)
    path(ctx, [p.x + 28, y, p.x + p.w - 28, y], 'rgba(90,120,140,0.25)', 1);
  path(ctx, [p.x + 64, p.y + 84, p.x + 64, p.y + p.h - 20], 'rgba(217,106,85,0.5)', 1);
  text(ctx, 'NOTEBOOK', p.x + 84, p.y + 44, 24, C.woodDark, 'left', SERIF, 'bold');
  text(ctx, 'clues you have found — scroll with the wheel', p.x + 84, p.y + 72, 13, '#7a6a4d');
  const clueIds = S.clues || [];
  const viewX = p.x + 84, viewY = p.y + 96, viewW = p.w - 140, viewH = p.h - 124;
  ctx.save();
  ctx.beginPath(); ctx.rect(viewX - 6, viewY, viewW + 12, viewH); ctx.clip();
  let y = viewY + 16 - (S.overlay.scroll || 0);
  if (clueIds.length === 0) {
    ctx.font = `italic 16px ${SERIF}`; ctx.fillStyle = '#7a6a4d';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('Nothing yet. Look closely — the tower hides things in plain sight.', viewX, y);
    y += 30;
  }
  for (const id of clueIds) {
    const clue = lookup(CLUES, id);
    const title = (clue && clue.title) || itemName(id);
    const body = (clue && (clue.text || clue.body)) || (typeof clue === 'string' ? clue : '');
    drawBellGlyph(ctx, viewX + 8, y, 6, C.brass);
    text(ctx, title, viewX + 26, y, 17, C.woodDark, 'left', SERIF, 'bold');
    y += 24;
    ctx.font = `15px ${FONT}`; ctx.fillStyle = '#4a3d28';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    y = wrapText(ctx, body, viewX + 26, y, viewW - 40, 21) + 16;
  }
  ctx.restore();
  const contentH = y + (S.overlay.scroll || 0) - viewY;
  if (contentH > viewH) { // scrollbar
    const trackX = p.x + p.w - 34;
    fillRR(ctx, trackX, viewY, 7, viewH, 3.5, 'rgba(70,48,30,0.15)');
    const thumbH = Math.max(36, (viewH / contentH) * viewH);
    const thumbY = viewY + ((S.overlay.scroll || 0) / (contentH - viewH)) * (viewH - thumbH);
    fillRR(ctx, trackX, thumbY, 7, thumbH, 3.5, 'rgba(70,48,30,0.55)');
  }
  drawClose(ctx, p, true);
}

// --- logbook --------------------------------------------------------------
export function logbookButtons() {
  return [{ action: 'close', ...closeButton(LOGBOOK) }];
}
function drawLogbook(ctx, S, t) {
  dim(ctx);
  const p = LOGBOOK;
  panel(ctx, p, C.woodDark, '#2e1f12');
  const pageW = (p.w - 36) / 2;
  const leftX = p.x + 14, rightX = p.x + 22 + pageW;
  fillRR(ctx, leftX, p.y + 14, pageW, p.h - 28, 6, C.paper);
  fillRR(ctx, rightX, p.y + 14, pageW, p.h - 28, 6, '#efe3c8');
  const spine = ctx.createLinearGradient(p.x + p.w / 2 - 22, 0, p.x + p.w / 2 + 22, 0);
  spine.addColorStop(0, 'rgba(70,48,30,0)');
  spine.addColorStop(0.5, 'rgba(70,48,30,0.35)');
  spine.addColorStop(1, 'rgba(70,48,30,0)');
  ctx.fillStyle = spine; ctx.fillRect(p.x + p.w / 2 - 22, p.y + 14, 44, p.h - 28);
  const ink = '#4a3d28';
  text(ctx, 'KEEPER’S LOGBOOK', leftX + 34, p.y + 52, 20, C.woodDark, 'left', SERIF, 'bold');
  const entries = [
    ['Nov 3 —', 'Storm took the supply boat’s lantern. I keep the spare wick where the tools sleep.'],
    ['Nov 9 —', 'Wardrobe sticks again. Three wheels, and the year this tower first lit.'],
    ['Nov 14 —', 'Generator coughs. A fresh fuse, then oil before she’ll sing.'],
    ['Nov 21 —', 'Lamp room code is the year of the wreck, as always.'],
  ];
  let y = p.y + 96;
  for (const [date, body] of entries) {
    text(ctx, date, leftX + 34, y, 15, C.red, 'left', SERIF, 'bold');
    ctx.font = `15px ${SERIF}`; ctx.fillStyle = ink;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    y = wrapText(ctx, body, leftX + 34, y + 24, pageW - 68, 21) + 20;
  }
  text(ctx, 'LAST ENTRY', rightX + 34, p.y + 52, 20, C.woodDark, 'left', SERIF, 'bold');
  ctx.font = `16px ${SERIF}`; ctx.fillStyle = ink;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  y = wrapText(ctx, 'If the fog takes me, mind the order of the sky and sea, '
    + 'the way I chalked it for the toolbox:', rightX + 34, p.y + 96, pageW - 68, 23);
  const doodleY = y + 46; // symbol doodles in order, hand-drawn style
  SYMBOL_NAMES.forEach((sym, i) => {
    const cx = rightX + 72 + i * 92;
    circ(ctx, cx, doodleY, 34, null, 'rgba(70,48,30,0.4)', 1.4);
    drawSymbolGlyph(ctx, sym, cx, doodleY, 21, C.woodDark);
    text(ctx, sym.toUpperCase(), cx, doodleY + 50, 12, ink, 'center', FONT, 'bold');
    if (i < 3) text(ctx, '›', cx + 46, doodleY, 22, C.brass, 'center', SERIF, 'bold');
  });
  ctx.font = `italic 17px ${SERIF}`; ctx.fillStyle = ink;
  wrapText(ctx, 'And when the lamp is lit and the fog is thick — '
    + 'ring the bell nine times, and the boat will find us.',
    rightX + 34, doodleY + 92, pageW - 68, 24);
  drawBellGlyph(ctx, rightX + pageW - 52, p.y + p.h - 58, 16, C.brass);
  drawClose(ctx, p, true);
}

// --- intro / ending -------------------------------------------------------
function drawIntro(ctx, S, t) {
  dim(ctx, 0.78);
  const cx = W / 2, bob = Math.sin(t * 1.6) * 4;
  drawBellGlyph(ctx, cx, 168 + bob, 30, C.amber);
  for (let i = 0; i < 2; i++) { // halo rings around the bell
    const r = 52 + i * 26 + Math.sin(t * 1.6 + i) * 4;
    circ(ctx, cx, 168 + bob, r, null, `rgba(242,176,78,${0.35 - i * 0.14})`, 2);
  }
  text(ctx, titleOf(INTRO, 'THE NINTH BELL'), cx, 262, 58, C.paper, 'center', SERIF, 'bold');
  ctx.fillStyle = C.brass; ctx.fillRect(cx - 130, 292, 260, 2);
  let y = 330;
  ctx.font = `17px ${FONT}`; ctx.fillStyle = C.paperDim;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const line of linesOf(INTRO)) y = wrapText(ctx, line, cx, y, 760, 25) + 6;
  ctx.save(); ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 3);
  text(ctx, 'Click or press Enter to begin', cx, Math.max(y + 36, 556),
    19, C.amber, 'center', FONT, 'bold');
  ctx.restore();
  text(ctx, 'mouse + keyboard · sound on if you can', cx, 606, 13,
    'rgba(203,189,156,0.65)', 'center');
}
function drawEnding(ctx, S, t) {
  dim(ctx, 0.8);
  const cx = W / 2;
  drawBellGlyph(ctx, cx, 150, 26, C.seafoam);
  text(ctx, titleOf(ENDING, 'THE BOAT FINDS YOU'), cx, 216, 46, C.paper, 'center', SERIF, 'bold');
  ctx.fillStyle = C.seafoamDim; ctx.fillRect(cx - 110, 244, 220, 2);
  let y = 282;
  ctx.font = `17px ${FONT}`; ctx.fillStyle = C.paperDim;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const line of linesOf(ENDING)) y = wrapText(ctx, line, cx, y, 760, 25) + 6;
  const fs = S.finalScore || {};
  const stats = [
    ['TIME', mmss(S.elapsed)],
    ['HINTS', String(S.hintsUsed ?? fs.hints ?? 0)],
    ['MOVES', String(S.moves ?? fs.moves ?? 0)],
  ];
  if (fs.grade || fs.score != null) stats.push(['GRADE', String(fs.grade ?? fs.score)]);
  const cardW = Math.max(430, stats.length * 128);
  const cardX = cx - cardW / 2, cardY = Math.max(y + 18, 430);
  fillRR(ctx, cardX, cardY, cardW, 86, 14, C.inkPanel, C.brassDark, 1.6);
  stats.forEach(([label, value], i) => {
    const sx = cardX + (cardW / stats.length) * (i + 0.5);
    text(ctx, label, sx, cardY + 24, 12, C.paperDim, 'center', FONT, 'bold');
    text(ctx, value, sx, cardY + 56, label === 'GRADE' ? 32 : 26,
      label === 'GRADE' ? C.amber : C.paper, 'center', SERIF, 'bold');
    if (i > 0) {
      ctx.fillStyle = C.line;
      ctx.fillRect(cardX + (cardW / stats.length) * i, cardY + 16, 1, 54);
    }
  });
  ctx.save(); ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 3);
  text(ctx, 'Click to play again', cx, cardY + 128, 19, C.amber, 'center', FONT, 'bold');
  ctx.restore();
}

// ---------------------------------------------------------------- dispatch
export function drawOverlay(ctx, S, t) {
  if (!S.overlay) return;
  switch (S.overlay.type) {
    case 'keypad': drawKeypad(ctx, S, t); break;
    case 'dial': drawDial(ctx, S, t); break;
    case 'symbols': drawSymbols(ctx, S, t); break;
    case 'notebook': drawNotebook(ctx, S, t); break;
    case 'logbook': drawLogbook(ctx, S, t); break;
    case 'intro': drawIntro(ctx, S, t); break;
    case 'ending': drawEnding(ctx, S, t); break;
    default: break;
  }
}
