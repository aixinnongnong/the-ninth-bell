// The Ninth Bell — entry point. Wires the three rooms, the inventory,
// notebook, hint system and lock overlays into one point-and-click loop.
// Mouse: click objects, click an inventory item to select it, then click
// where to use it. Keyboard: 1-9 select items, N notebook, H hint,
// Esc closes a panel, Enter begins. Everything runs offline from game/.
import { createState, interact, useItem, solveOverlay, requestHint, score, say } from './state.js';
import { draw as drawQuarters, HOTSPOTS as HS_QUARTERS } from './scene-quarters.js';
import { draw as drawCellar, HOTSPOTS as HS_CELLAR } from './scene-cellar.js';
import { draw as drawLamp, HOTSPOTS as HS_LAMP } from './scene-lamp.js';
import { draw as drawSignal, HOTSPOTS as HS_SIGNAL } from './scene-signal.js';
import {
  drawTopBar, drawInventory, drawMessage, drawHoverLabel, drawOverlay,
  BUTTONS, invSlotAt, keypadButtons, dialButtons, symbolButtons,
  notebookButtons, logbookButtons, tuneButtons, morseButtons,
} from './ui.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = createAudio();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let S = shot ? (stageShot(shot) || createState()) : createState();
if (!shot) S.overlay = { type: 'intro' };
let hover = null;      // {label, x, y} under the cursor
let mouse = { x: -99, y: -99 };
let saveTimer = 0;

const SCENES = {
  quarters: { draw: drawQuarters, hotspots: HS_QUARTERS },
  cellar: { draw: drawCellar, hotspots: HS_CELLAR },
  lamp: { draw: drawLamp, hotspots: HS_LAMP },
  signal: { draw: drawSignal, hotspots: HS_SIGNAL },
};

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (ev.clientX - r.left - ox) / scale, y: (ev.clientY - r.top - oy) / scale };
}

function announce() {
  if (statusEl && S.message) statusEl.textContent = S.message;
}

function act(result) {
  if (result && result.sound) audio.play(result.sound);
  if (S.ended && !S.finalScore) S.finalScore = score(S);
  announce();
  persist();
}

function persist() {
  if (shot) return;
  try {
    const { overlay, ...rest } = S;
    localStorage.setItem('ninth-bell-save', JSON.stringify(rest));
  } catch (e) { /* private mode: play on without saving */ }
}

function restore() {
  if (shot) return false;
  try {
    const raw = localStorage.getItem('ninth-bell-save');
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (!saved || saved.ended || !saved.room) return false;
    S = Object.assign(createState(), saved);
    S.overlay = null;
    S.startedAt = Date.now() - (S.elapsed || 0) * 1000;
    say(S, 'The storm is still up. You pick up where you left off.');
    return true;
  } catch (e) { return false; }
}

function hotspotAt(x, y) {
  const list = SCENES[S.room].hotspots;
  // Later hotspots draw on top, so hit-test back to front.
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function buttonAt(list, x, y) {
  return list.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

function begin() {
  audio.startAmbience();
  if (S.overlay && S.overlay.type === 'intro') {
    S.overlay = null;
    S.startedAt = Date.now();
    if (!restore()) say(S, 'Locked in. The lamp is dark, the ship is coming, and the keeper is gone. Look around.');
    announce();
  }
}

function overlayClick(x, y) {
  const o = S.overlay;
  if (!o) return false;
  if (o.type === 'intro') { begin(); return true; }
  if (o.type === 'ending') {
    S = createState();
    S.overlay = { type: 'intro' };
    try { localStorage.removeItem('ninth-bell-save'); } catch (e) {}
    return true;
  }
  if (o.type === 'keypad') {
    const b = buttonAt(keypadButtons(), x, y);
    if (!b) return true;
    if (b.key === 'close') { S.overlay = null; audio.play('click'); return true; }
    if (b.key === 'clear') { o.entry = ''; audio.play('click'); return true; }
    if (b.key === 'enter') {
      if (o.entry === o.code) { S.overlay = null; act(solveOverlay(S, 'keypad')); }
      else { o.entry = ''; audio.play('error'); say(S, 'The lock buzzes, unimpressed. Four digits, keeper. Think.'); announce(); }
      return true;
    }
    if (o.entry.length < 4) { o.entry += b.key; audio.play('keypadBeep'); }
    return true;
  }
  if (o.type === 'dial') {
    const b = buttonAt(dialButtons(), x, y);
    if (!b) return true;
    if (b.action === 'close') { S.overlay = null; audio.play('click'); return true; }
    if (b.action === 'open') {
      if (o.dials.join('') === o.code.join('')) { const kind = o.kind || 'dial'; S.overlay = null; act(solveOverlay(S, kind)); }
      else { audio.play('error'); say(S, o.kind === 'safe' ? 'The dials turn, the bolt does not. The shore remembered this number — did you?' : 'The dials turn, the bolt does not. The clock knows this number.'); announce(); }
      return true;
    }
    const i = Number(b.action.slice(-1));
    const d = b.action.startsWith('up') ? 1 : 9;
    o.dials[i] = (o.dials[i] + d) % 10;
    audio.play('dialClick');
    return true;
  }
  if (o.type === 'symbols') {
    const b = buttonAt(symbolButtons(), x, y);
    if (!b) return true;
    if (b.sym === 'close') { S.overlay = null; audio.play('click'); return true; }
    if (b.sym === 'clear') { o.entry = []; audio.play('click'); return true; }
    o.entry.push(b.sym);
    audio.play('dialClick');
    if (o.entry.length === o.seq.length) {
      if (o.entry.join() === o.seq.join()) { S.overlay = null; act(solveOverlay(S, 'symbols')); }
      else { o.entry = []; audio.play('error'); say(S, 'Wrong order. The logbook margin doodles it plainly.'); announce(); }
    }
    return true;
  }
  if (o.type === 'tune') {
    const b = buttonAt(tuneButtons(), x, y);
    if (!b) return true;
    if (b.action === 'close') { S.overlay = null; audio.play('click'); return true; }
    if (b.action === 'minus' || b.action === 'plus') {
      const d = b.action === 'plus' ? 0.5 : -0.5;
      o.freq = Math.round(Math.min(140, Math.max(100, o.freq + d)) * 10) / 10;
      audio.play('dialClick');
      return true;
    }
    if (b.action === 'lock') {
      if (Math.abs(o.freq - o.target) < 0.01) { S.overlay = null; act(solveOverlay(S, 'tune')); }
      else { audio.play('error'); say(S, 'Only static answers there. The coast station listens on 121.5 — the pinned note said so.'); announce(); }
      return true;
    }
    return true;
  }
  if (o.type === 'morse') {
    const b = buttonAt(morseButtons(), x, y);
    if (!b) return true;
    if (b.action === 'close') { S.overlay = null; audio.play('click'); return true; }
    if (b.action === 'clear') { o.entry = ''; audio.play('click'); return true; }
    if (b.action === 'dot' || b.action === 'dash') {
      o.entry += b.action === 'dot' ? '.' : '-';
      audio.play('keypadBeep');
      const target = '...---...';
      if (o.entry === target) { S.overlay = null; act(solveOverlay(S, 'morse')); }
      else if (!target.startsWith(o.entry)) {
        o.entry = '';
        audio.play('error');
        say(S, 'The key stumbles — that is not SOS. Three short, three long, three short. Again, keeper.');
        announce();
      }
      return true;
    }
    return true;
  }
  if (o.type === 'notebook' || o.type === 'logbook') {
    const list = o.type === 'notebook' ? notebookButtons() : logbookButtons();
    const b = buttonAt(list, x, y);
    if (b && b.action === 'close') { S.overlay = null; audio.play('click'); }
    return true;
  }
  return true;
}

canvas.addEventListener('pointermove', (ev) => {
  mouse = toGame(ev);
  hover = null;
  if (S.overlay) return;
  const h = hotspotAt(mouse.x, mouse.y);
  if (h) hover = { label: h.label, x: mouse.x, y: mouse.y };
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  audio.startAmbience();
  if (overlayClick(p.x, p.y)) return;

  const top = buttonAt(BUTTONS, p.x, p.y);
  if (top) {
    if (top.id === 'notebook') { S.overlay = { type: 'notebook', scroll: 0 }; audio.play('click'); }
    if (top.id === 'hint') {
      S.hintText = requestHint(S);
      S.hintAt = Date.now();
      audio.play('click');
      announce();
    }
    return;
  }

  const item = invSlotAt(S, p.x, p.y);
  if (item) {
    // Clicking a second item while one is selected tries the combination
    // (matches on the lantern is the one that matters).
    if (S.selected && S.selected !== item) {
      const used = S.selected;
      S.selected = null;
      act(useItem(S, used, item));
      return;
    }
    if (item === 'logbook' && S.selected === 'logbook') {
      S.overlay = { type: 'logbook' };
      audio.play('click');
      return;
    }
    S.selected = S.selected === item ? null : item;
    audio.play('click');
    return;
  }

  const h = hotspotAt(p.x, p.y);
  if (h) {
    S.moves++;
    if (S.selected) {
      const used = S.selected;
      const before = S.items.length;
      const result = useItem(S, used, h.id);
      if (S.items.length !== before || !S.items.includes(used)) S.selected = null;
      act(result);
    } else {
      act(interact(S, h.id));
    }
  }
});

canvas.addEventListener('wheel', (ev) => {
  if (S.overlay && S.overlay.type === 'notebook') {
    S.overlay.scroll = Math.max(0, (S.overlay.scroll || 0) + Math.sign(ev.deltaY) * 40);
  }
}, { passive: true });

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (S.overlay && S.overlay.type === 'intro' && (k === 'enter' || k === ' ')) { begin(); return; }
  if (k === 'escape' && S.overlay && S.overlay.type !== 'intro' && S.overlay.type !== 'ending') {
    S.overlay = null; audio.play('click'); return;
  }
  if (S.overlay) {
    if (S.overlay.type === 'keypad' && /^[0-9]$/.test(k) && S.overlay.entry.length < 4) {
      S.overlay.entry += k; audio.play('keypadBeep');
    }
    if (S.overlay.type === 'keypad' && k === 'backspace') S.overlay.entry = S.overlay.entry.slice(0, -1);
    if (S.overlay.type === 'keypad' && k === 'enter') {
      const o = S.overlay;
      if (o.entry === o.code) { S.overlay = null; act(solveOverlay(S, 'keypad')); }
      else { o.entry = ''; audio.play('error'); }
    }
    if (S.overlay && S.overlay.type === 'tune' && (k === 'arrowleft' || k === 'arrowright')) {
      const o = S.overlay;
      o.freq = Math.round(Math.min(140, Math.max(100, o.freq + (k === 'arrowright' ? 0.5 : -0.5))) * 10) / 10;
      audio.play('dialClick');
    }
    if (S.overlay && S.overlay.type === 'morse' && (k === '.' || k === '-')) {
      const o = S.overlay;
      o.entry += k;
      audio.play('keypadBeep');
      const target = '...---...';
      if (o.entry === target) { S.overlay = null; act(solveOverlay(S, 'morse')); }
      else if (!target.startsWith(o.entry)) { o.entry = ''; audio.play('error'); }
    }
    return;
  }
  if (k === 'n') { S.overlay = { type: 'notebook', scroll: 0 }; audio.play('click'); }
  else if (k === 'h') { S.hintText = requestHint(S); S.hintAt = Date.now(); audio.play('click'); }
  else if (k === 'm') { audio.toggleMute(); say(S, audio.muted ? 'Sound off. Only the storm in your head.' : 'Sound on.'); announce(); }
  else if (/^[1-9]$/.test(k)) {
    const item = S.items[Number(k) - 1];
    if (item) { S.selected = S.selected === item ? null : item; audio.play('click'); }
  }
});

function frame(now) {
  const t = now / 1000;
  if (!S.overlay || S.overlay.type !== 'intro') {
    if (!S.ended) S.elapsed = Math.floor((Date.now() - S.startedAt) / 1000);
  }
  if (now - saveTimer > 5000) { saveTimer = now; persist(); }

  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#08131d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);

  SCENES[S.room].draw(ctx, S, t);
  drawTopBar(ctx, S, t);
  drawInventory(ctx, S, t, hover && hover.label);
  drawMessage(ctx, S, t);
  if (hover && !S.overlay) drawHoverLabel(ctx, hover.label, hover.x, hover.y);
  if (S.overlay) drawOverlay(ctx, S, t);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: lets the maker's playtest driver read state and click real
// hotspots by id. Harmless in play; the game needs no network either way.
window.__ninthBell = {
  state: () => S,
  hotspots: () => SCENES[S.room].hotspots,
  version: '1.0.0',
};
