// draw-helpers.js — shared vector drawing utilities for The Last Light
// Pure canvas paths, no assets. Deterministic: no Math.random in render.

export const C = {
  ink: '#101820', night: '#0b1c2c', deep: '#122a3a', teal: '#1d4a52',
  tealLight: '#2e6b6a', seafoam: '#8fc7b8', sea: '#173e55', seaDark: '#0e2a3f',
  amber: '#f2b04e', amberBright: '#ffd27a', flame: '#ff9a3c', ember: '#e25822',
  brass: '#c19a3f', brassDark: '#8a6d2b', brassLight: '#e8c877',
  wood: '#6b4a2f', woodDark: '#4a3220', woodLight: '#8a6544', woodPale: '#a8835c',
  stone: '#5d6a72', stoneDark: '#3d4a52', stoneLight: '#7d8b92', mortar: '#2c383f',
  paper: '#e8dcc0', paperDark: '#cbbd97', red: '#b03a2e', redBright: '#d94f3d',
  cream: '#f4ead2', iron: '#2a2f36', ironLight: '#4a525c', rust: '#8a4a2e',
  glass: '#b8d8dc', white: '#f7f3e8', black: '#0a0e12', green: '#3f7a4e',
  coat: '#31485e', blanket: '#7a3b3b', blanketStripe: '#c9a86a',
};

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }

export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

export function radial(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

// Seeded LCG — stable pseudo-random stream for speckles / grain placement.
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function flicker(t, seed = 0) {
  const a = Math.sin(t * 11.3 + seed * 7.1) * 0.5;
  const b = Math.sin(t * 23.7 + seed * 3.3) * 0.3;
  const c = Math.sin(t * 5.1 + seed) * 0.2;
  return 0.86 + (a + b + c) * 0.14; // ~0.72 .. 1.0
}

export function shadowEllipse(ctx, x, y, rx, ry, alpha = 0.35) {
  ctx.save();
  ctx.fillStyle = `rgba(4,8,12,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function glow(ctx, x, y, r, color = '255,190,90', alpha = 0.5) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color},${alpha})`);
  g.addColorStop(0.35, `rgba(${color},${alpha * 0.45})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function woodPlanks(ctx, x, y, w, h, base = C.wood, vertical = false, plank = 34, seed = 7) {
  const rand = rng(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  const n = Math.ceil((vertical ? w : h) / plank) + 1;
  for (let i = 0; i < n; i++) {
    const tone = 0.82 + rand() * 0.36;
    ctx.fillStyle = shade(base, tone);
    if (vertical) ctx.fillRect(x + i * plank, y, plank, h);
    else ctx.fillRect(x, y + i * plank, w, plank);
    // grain streaks
    ctx.strokeStyle = 'rgba(30,18,8,0.25)'; ctx.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      const off = rand() * plank;
      ctx.beginPath();
      if (vertical) {
        const gx = x + i * plank + off;
        ctx.moveTo(gx, y); ctx.bezierCurveTo(gx + 3, y + h * 0.33, gx - 3, y + h * 0.66, gx + 2, y + h);
      } else {
        const gy = y + i * plank + off;
        ctx.moveTo(x, gy); ctx.bezierCurveTo(x + w * 0.33, gy + 3, x + w * 0.66, gy - 3, x + w, gy + 2);
      }
      ctx.stroke();
    }
    // seam + knots
    ctx.fillStyle = 'rgba(20,12,5,0.55)';
    if (vertical) ctx.fillRect(x + i * plank - 1, y, 2, h);
    else ctx.fillRect(x, y + i * plank - 1, w, 2);
    if (rand() > 0.55) {
      const kx = vertical ? x + i * plank + plank / 2 : x + rand() * w;
      const ky = vertical ? y + rand() * h : y + i * plank + plank / 2;
      ctx.strokeStyle = 'rgba(35,20,8,0.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(kx, ky, 5, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(kx, ky, 2.2, 1.6, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

export function stoneWall(ctx, x, y, w, h, seed = 11, base = C.stone) {
  const rand = rng(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = C.mortar; ctx.fillRect(x, y, w, h);
  const bh = 44;
  let row = 0;
  for (let yy = y - 6; yy < y + h; yy += bh, row++) {
    let xx = x - (row % 2 ? 60 : 10) - rand() * 30;
    while (xx < x + w) {
      const bw = 95 + rand() * 85;
      const tone = 0.78 + rand() * 0.44;
      ctx.fillStyle = shade(base, tone);
      rr(ctx, xx + 3, yy + 3, bw - 6, bh - 6, 7); ctx.fill();
      // top light / bottom shade for relief
      ctx.fillStyle = 'rgba(255,240,210,0.10)';
      rr(ctx, xx + 3, yy + 3, bw - 6, 8, 6); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      rr(ctx, xx + 3, yy + bh - 13, bw - 6, 10, 6); ctx.fill();
      // pitting
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.arc(xx + 8 + rand() * (bw - 16), yy + 8 + rand() * (bh - 16), 1 + rand() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      xx += bw;
    }
  }
  ctx.restore();
}

export function rainStreaks(ctx, t, x, y, w, h, n = 60, alpha = 0.5) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = `rgba(190,220,235,${alpha})`;
  ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  const rand = rng(99);
  for (let i = 0; i < n; i++) {
    const sx = rand() * (w + 80) - 40;
    const speed = 520 + rand() * 380;
    const len = 16 + rand() * 26;
    const phase = rand() * 1000;
    const yy = ((phase + t * speed) % (h + 60)) - 30;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.beginPath();
    ctx.moveTo(x + sx, y + yy);
    ctx.lineTo(x + sx - len * 0.28, y + yy + len);
    ctx.stroke();
  }
  ctx.restore();
}

export function labelTag(ctx, text, x, y) {
  ctx.save();
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  shadowEllipse(ctx, x, y + 14, w / 2, 5, 0.3);
  ctx.fillStyle = 'rgba(10,22,32,0.92)';
  rr(ctx, x - w / 2, y - 15, w, 30, 15); ctx.fill();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = C.amberBright;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

export function padlock(ctx, x, y, s = 30, open = false) {
  ctx.save();
  ctx.translate(x, y);
  const u = s / 30;
  ctx.scale(u, u);
  // shackle
  ctx.strokeStyle = '#9aa6ae'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  if (open) { ctx.arc(6, -8, 9, Math.PI * 0.95, Math.PI * 2.05); }
  else { ctx.arc(0, -8, 9, Math.PI, Math.PI * 2); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(open ? 6 : 0, -8, 9, Math.PI * 1.15, Math.PI * 1.7); ctx.stroke();
  // body
  const g = grad(ctx, -13, -6, 13, 18, [[0, C.brassLight], [0.45, C.brass], [1, C.brassDark]]);
  ctx.fillStyle = g;
  rr(ctx, -13, -6, 26, 24, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,245,210,0.35)';
  rr(ctx, -11, -4, 22, 5, 3); ctx.fill();
  // keyhole
  ctx.fillStyle = '#241a08';
  ctx.beginPath(); ctx.arc(0, 4, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, 5); ctx.lineTo(2, 5); ctx.lineTo(3, 12); ctx.lineTo(-3, 12); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function keyholePlate(ctx, x, y, w = 30, h = 52) {
  ctx.save();
  ctx.translate(x, y);
  const g = grad(ctx, -w / 2, 0, w / 2, 0, [[0, C.brassDark], [0.5, C.brassLight], [1, C.brassDark]]);
  ctx.fillStyle = g;
  rr(ctx, -w / 2, -h / 2, w, h, w / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#1c1406';
  ctx.beginPath(); ctx.arc(0, -6, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-3.4, -3); ctx.lineTo(3.4, -3); ctx.lineTo(5, 14); ctx.lineTo(-5, 14); ctx.closePath(); ctx.fill();
  for (const sy of [-h / 2 + 8, h / 2 - 8]) {
    ctx.fillStyle = C.brassDark;
    ctx.beginPath(); ctx.arc(0, sy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,26,4,0.9)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-2.4, sy); ctx.lineTo(2.4, sy); ctx.stroke();
  }
  ctx.restore();
}

// Number dial wheel (0-9) with knurled edge; value shown in window at top.
export function dialWheel(ctx, x, y, r, value) {
  ctx.save();
  ctx.translate(x, y);
  const g = radial(ctx, -r * 0.3, -r * 0.3, r * 0.1, r, [[0, '#5a646e'], [0.7, C.iron], [1, '#151a1f']]);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 2; ctx.stroke();
  // knurling
  ctx.strokeStyle = 'rgba(220,230,240,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  // digit window
  ctx.fillStyle = C.paper;
  rr(ctx, -r * 0.52, -r * 0.58, r * 1.04, r * 1.16, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,5,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.font = `bold ${Math.round(r * 1.05)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(((value % 10) + 10) % 10), 0, 2);
  // index mark
  ctx.fillStyle = C.amber;
  ctx.beginPath(); ctx.moveTo(0, -r - 7); ctx.lineTo(-5, -r - 15); ctx.lineTo(5, -r - 15); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function rivets(ctx, x, y, w, h, n = 4, color = C.brassDark) {
  ctx.save();
  ctx.fillStyle = color;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const fx = n === 1 ? 0.5 : i / (n - 1);
    pts.push([x + fx * w, y], [x + fx * w, y + h]);
  }
  for (const [px, py] of pts) {
    ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.5)';
    ctx.beginPath(); ctx.arc(px - 1, py - 1, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color;
  }
  ctx.restore();
}

export function vignette(ctx, alpha = 0.42) {
  ctx.save();
  const g = ctx.createRadialGradient(640, 340, 320, 640, 340, 820);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(2,6,10,${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 44, 1280, 596);
  ctx.restore();
}

export function grainSpeckle(ctx, seed = 5, n = 500, alpha = 0.05) {
  const rand = rng(seed);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = rand() * 1280, y = 44 + rand() * 596;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,240,210,${alpha})` : `rgba(0,0,0,${alpha + 0.02})`;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  ctx.restore();
}

export function txt(ctx, text, x, y, size = 16, color = C.cream, align = 'center', bold = false, font = 'Georgia, serif') {
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Multiply a hex color's brightness.
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(Math.round(((n >> 16) & 255) * f), 0, 255);
  const g = clamp(Math.round(((n >> 8) & 255) * f), 0, 255);
  const b = clamp(Math.round((n & 255) * f), 0, 255);
  return `rgb(${r},${g},${b})`;
}

// Lit candle / oil-lamp flame with halo. Returns flame tip position.
export function flame(ctx, x, y, s, t, seed = 0) {
  const f = flicker(t, seed);
  const sway = Math.sin(t * 6.3 + seed) * 2.2 * s;
  glow(ctx, x, y - 6 * s, 90 * s * f, '255,180,80', 0.55 * f);
  ctx.save();
  ctx.translate(x + sway * 0.4, y);
  ctx.scale(s, s * f);
  const g = grad(ctx, 0, 4, 0, -26, [[0, 'rgba(255,120,30,0.95)'], [0.55, 'rgba(255,190,70,0.98)'], [1, 'rgba(255,240,190,0.9)']]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.bezierCurveTo(8, -14, 9, -4, 5, 2);
  ctx.bezierCurveTo(2, 6, -2, 6, -5, 2);
  ctx.bezierCurveTo(-9, -4, -8, -14, 0, -28);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,252,230,0.95)';
  ctx.beginPath(); ctx.ellipse(0, -4, 3.2, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
