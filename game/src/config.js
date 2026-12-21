// The Ninth Bell — shared configuration, palette and drawing helpers.
// Logical canvas is 1280x720; the renderer scales this to fit the window.

export const W = 1280;
export const H = 720;

export const LAYOUT = {
  topBar: 44,       // objective / timer / buttons strip, y 0..44
  roomTop: 44,      // play area starts below the top bar
  roomBottom: 640,  // play area ends where the inventory begins
  invY: 640,        // inventory bar, y 640..720
  invH: 80,
  invSlot: 68,      // inventory slot size (square)
  invGap: 10,       // gap between inventory slots
};

// A storm-night lighthouse: deep teal-navy dark, warm amber lamplight,
// tarnished brass, weathered wood, wet stone, one seafoam accent.
export const PALETTE = {
  // night & sea
  abyss: '#07141c',
  deepNavy: '#0b2233',
  tealNight: '#10394a',
  tealMid: '#175263',
  seafoam: '#7fd4c1',
  seafoamDim: '#3f8f7f',
  foamPale: '#d7f0e8',

  // lamplight & fire
  amber: '#f2b04e',
  amberBright: '#ffd98a',
  amberDeep: '#c47b25',
  ember: '#e0642f',
  flameCore: '#fff3c4',
  glowWarm: 'rgba(242,176,78,0.18)',

  // brass & metal
  brass: '#b08a3e',
  brassLight: '#d9b264',
  brassDark: '#7a5c26',
  iron: '#3c4650',
  ironDark: '#232b33',
  ironLight: '#66727d',
  rust: '#8a4a2b',

  // weathered wood
  woodDark: '#3a2a1c',
  woodMid: '#5b4128',
  woodLight: '#7d5c38',
  woodPale: '#a07d52',
  woodGrey: '#6e6257',

  // stone & plaster
  stoneDark: '#2c343b',
  stoneMid: '#46525b',
  stoneLight: '#6b7a83',
  plaster: '#8d928c',
  plasterPale: '#b3b6aa',

  // paper & cloth
  paper: '#e8dcc0',
  paperDark: '#c9b891',
  ink: '#2a2118',
  clothRed: '#7e3540',
  clothBlue: '#35506e',
  clothCream: '#d8cbb2',

  // UI
  uiPanel: 'rgba(9,28,40,0.92)',
  uiPanelLight: 'rgba(23,58,76,0.94)',
  uiBorder: '#b08a3e',
  uiBorderDim: '#5c4a28',
  uiText: '#efe3c8',
  uiTextDim: '#b9ab8c',
  uiTextFaint: '#7d7460',
  uiAccent: '#7fd4c1',
  uiDanger: '#e0642f',
  shadow: 'rgba(0,0,0,0.45)',
  vignette: 'rgba(3,10,16,0.55)',
};

export const FONT = {
  display: 'Georgia, "Times New Roman", "Songti SC", serif',
  body: '"Segoe UI", "Helvetica Neue", Arial, "PingFang SC", sans-serif',
  mono: '"SF Mono", Consolas, "Courier New", monospace',
  // ready-made canvas font strings
  title: '700 54px Georgia, "Times New Roman", serif',
  subtitle: 'italic 20px Georgia, "Times New Roman", serif',
  heading: '700 22px Georgia, "Times New Roman", serif',
  label: '600 15px "Segoe UI", Arial, sans-serif',
  small: '13px "Segoe UI", Arial, sans-serif',
  tiny: '11px "Segoe UI", Arial, sans-serif',
};

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Rounded-rectangle path. Caller fills / strokes afterwards.
export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

// Text helper. opts: {font, color, align, baseline, alpha, shadow,
// maxWidth, lineHeight, wrap}. With wrap:true, str is word-wrapped to
// maxWidth and drawn line by line; returns the total height drawn.
export function txt(ctx, str, x, y, opts = {}) {
  const {
    font = FONT.small,
    color = PALETTE.uiText,
    align = 'left',
    baseline = 'top',
    alpha = 1,
    shadow = false,
    maxWidth = 0,
    lineHeight = 0,
    wrap = false,
  } = opts;

  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.globalAlpha = alpha;
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;
  }

  let lines = String(str).split('\n');
  if (wrap && maxWidth > 0) {
    const wrapped = [];
    for (const para of lines) {
      let line = '';
      for (const word of para.split(/\s+/)) {
        const trial = line ? line + ' ' + word : word;
        if (ctx.measureText(trial).width > maxWidth && line) {
          wrapped.push(line);
          line = word;
        } else {
          line = trial;
        }
      }
      wrapped.push(line);
    }
    lines = wrapped;
  }

  const size = parseFloat(font) || 14;
  const lh = lineHeight || Math.round(size * 1.35);
  lines.forEach((line, i) => {
    if (maxWidth > 0 && !wrap) ctx.fillText(line, x, y + i * lh, maxWidth);
    else ctx.fillText(line, x, y + i * lh);
  });
  ctx.restore();
  return lines.length * lh;
}

// Small extras the renderers lean on.
export function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(t, 0, 1))));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
