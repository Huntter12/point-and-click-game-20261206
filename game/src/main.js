// The Last Light of Gull Rock — bootstrap, game loop and input.
// Canvas 1280x720. Mouse + keyboard. Deterministic: seeded RNG, fixed clock
// in ?shot= mode, never Date.now() or Math.random() for staged scenes.

import { CANVAS_W, CANVAS_H, UI, createState, resetState, selectItem, clickHotspot, hotspotAt, inventorySlotAt, stepWalk } from './game.js';
import { makeRainDrops, drawHotspotGlow, drawTitlePlaque, drawMuteButton, drawObjectivesPanel, drawDialogueBar, drawInventoryStrip, drawWinPanel } from './art.js';
import { drawKeeperRoom } from './scene-keeper.js';
import { drawGalleryRoom } from './scene-gallery.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shotName = params.get('shot');

let state = createState(seed);
let drops = makeRainDrops(seed);
let time = 0;
let shotMode = false;
let lastTime = 0;

function announce() {
  if (statusLine) statusLine.textContent = `${state.speaker}: ${state.dialogue}`;
}

function playSound(name) {
  if (name === 'unlock') audio.unlock();
  else if (name === 'pour') audio.pour();
  else if (name === 'sizzle') audio.sizzle();
  else if (name === 'dry') audio.dry();
  else if (name === 'win') { audio.strike(); audio.win(); }
  else audio.tick();
}

function toCanvasCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((ev.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// Compose one frame: the current scene, then the hotspot glow, then the
// HUD. The scene files own the rooms; this file owns the order.
function drawFrame(t) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.scene === 'gallery') drawGalleryRoom(ctx, state, t, drops);
  else drawKeeperRoom(ctx, state, t, drops);
  drawHotspotGlow(ctx, state, t);
  drawTitlePlaque(ctx, state);
  drawMuteButton(ctx, state);
  drawObjectivesPanel(ctx, state);
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.won) drawWinPanel(ctx, state, t);
}

function handleClick(x, y) {
  audio.ensure();
  if (state.won) {
    if (pointIn(UI.winButton, x, y)) {
      resetState(state);
      announce();
      playSound('tick');
      return;
    }
    // Clicking elsewhere after the win does nothing harmful.
    return;
  }
  if (pointIn(UI.muteButton, x, y)) {
    state.muted = audio.toggleMute();
    return;
  }
  const itemId = inventorySlotAt(state, x, y);
  if (itemId) {
    selectItem(state, itemId);
    playSound('tick');
    return;
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    const result = clickHotspot(state, hotspot.id);
    playSound(result.sound);
    announce();
  }
}

function handleHover(x, y) {
  state.hoverX = x;
  state.hoverY = y;
  state.hoverHotspot = hotspotAt(state, x, y);
  state.hoverItem = inventorySlotAt(state, x, y);
  const over = state.hoverHotspot || state.hoverItem || (state.won && pointIn(UI.winButton, x, y)) || pointIn(UI.muteButton, x, y);
  canvas.style.cursor = over ? 'pointer' : 'default';
}

canvas.addEventListener('click', (ev) => {
  const p = toCanvasCoords(ev);
  handleClick(p.x, p.y);
});
canvas.addEventListener('mousemove', (ev) => {
  const p = toCanvasCoords(ev);
  handleHover(p.x, p.y);
});
canvas.addEventListener('mouseleave', () => {
  state.hoverHotspot = null;
  state.hoverItem = null;
});

document.addEventListener('keydown', (ev) => {
  audio.ensure();
  if (ev.key === 'Escape') {
    state.selected = null;
  } else if (ev.key === 'm' || ev.key === 'M') {
    state.muted = audio.toggleMute();
  } else if ((ev.key === 'r' || ev.key === 'R') && state.won) {
    resetState(state);
    announce();
  }
});

function frame(now) {
  const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
  lastTime = now;
  if (!shotMode) {
    time += dt;
    state.time = time;
    stepWalk(state, dt);
  }
  drawFrame(state.time);
  if (!shotMode) requestAnimationFrame(frame);
}

// Thunder rumbles when the lightning flashes (interactive mode only).
let lastFlash = 0;
setInterval(() => {
  if (shotMode || state.muted) return;
  const cycle = state.time % 6;
  const flashing = cycle >= 1.0 && cycle < 1.45;
  if (flashing && !lastFlash) audio.thunder();
  lastFlash = flashing;
}, 120);

// Test hooks: the play-test reads state through window.__gull.
window.__gull = { state, clickHotspot, selectItem, resetState };

if (shotName) {
  // Staged screenshot mode: freeze the clock, render once, signal ready.
  try {
    shotMode = true;
    const staged = stageShot(seed, shotName);
    state = staged.state;
    state.time = staged.time;
    // Wren has already arrived where the staging sent her.
    state.wrenX = state.wrenTargetX;
    state.walking = false;
    window.__gull.state = state;
    announce();
    drawFrame(state.time);
    window.__shotReady = true;
  } catch (err) {
    window.__shotError = String(err && err.message ? err.message : err);
  }
} else {
  announce();
  requestAnimationFrame(frame);
}
