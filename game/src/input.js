// Mouse and keyboard input for Sunset Taco Plaza. Clicks are mapped from the
// window back into the fixed 1280x720 logical field, so the game plays the same
// at any window size. Every clickable region is also reachable from the keyboard.

import { BUILDINGS, FIELD, SLOTS, STAFF } from './config.js';
import {
  SCREEN_PLAY,
  SCREEN_PROFIT,
  SCREEN_TITLE,
  build,
  hire,
  nextDay,
  sell,
  startGame,
  upgrade,
} from './world.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function inside(x, y, rx, ry, rw, rh) {
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
}

function buildMenuButtons(world) {
  const index = world.selectedSlot;
  if (index < 0) return [];
  const slot = SLOTS[index];
  const x = Math.min(slot.x, 1280 - 560);
  const y = slot.y + slot.h + 8;
  return Object.keys(BUILDINGS).map((type, i) => ({
    type,
    x: x + 16 + i * 172,
    y: y + 40,
    w: 164,
    h: 56,
  }));
}

function staffButtons(world) {
  const x = 340;
  const y = 120;
  return Object.keys(STAFF).map((kind, i) => ({
    kind,
    x: x + 450,
    y: y + 110 + i * 88 + 20,
    w: 120,
    h: 32,
  }));
}

export function handleClick(world, canvas, clientX, clientY) {
  const { x, y } = toLogical(canvas, clientX, clientY);
  if (world.screen === SCREEN_TITLE) {
    if (inside(x, y, 490, 470, 300, 60)) startGame(world);
    return;
  }
  if (world.screen === SCREEN_PROFIT) {
    // profit button sits at (490, 512) size 300x52, see render.js drawProfit
    if (inside(x, y, 490, 512, 300, 52)) nextDay(world);
    return;
  }
  if (world.staffOpen) {
    for (const b of staffButtons(world)) {
      if (inside(x, y, b.x, b.y, b.w, b.h)) {
        hire(world, b.kind);
        return;
      }
    }
    if (!inside(x, y, 340, 120, 600, 420)) world.staffOpen = false;
    return;
  }
  // build menu buttons first (they sit on top of the plaza)
  for (const b of buildMenuButtons(world)) {
    if (inside(x, y, b.x, b.y, b.w, b.h)) {
      build(world, world.selectedSlot, b.type);
      return;
    }
  }
  // building panel: upgrade / sell buttons at (760, 632) and (848, 632)
  if (world.selectedBuilding >= 0) {
    if (inside(x, y, 760, 632, 80, 24)) {
      upgrade(world, world.selectedBuilding);
      return;
    }
    if (inside(x, y, 848, 632, 80, 24)) {
      sell(world, world.selectedBuilding);
      return;
    }
  }
  // slots
  for (let i = 0; i < SLOTS.length; i += 1) {
    const s = SLOTS[i];
    if (inside(x, y, s.x, s.y, s.w, s.h)) {
      if (world.slots[i]) {
        world.selectedBuilding = i;
        world.selectedSlot = -1;
      } else {
        world.selectedSlot = i;
        world.selectedBuilding = -1;
      }
      return;
    }
  }
  // clicking empty plaza clears selection; HUD staff hint
  if (inside(x, y, 20, 14, 1240, 56)) world.staffOpen = true;
  else {
    world.selectedSlot = -1;
    world.selectedBuilding = -1;
  }
}

export function handleKey(world, key) {
  const k = key.toLowerCase();
  if (world.screen === SCREEN_TITLE) {
    if (k === 'enter' || k === ' ') startGame(world);
    return;
  }
  if (world.screen === SCREEN_PROFIT) {
    if (k === 'n' || k === 'enter' || k === ' ') nextDay(world);
    return;
  }
  if (k === 's') {
    world.staffOpen = !world.staffOpen;
    return;
  }
  if (k === 'n') {
    // end the day early from the keyboard
    world.dayTime = 45;
    return;
  }
  if (k === 'escape') {
    world.selectedSlot = -1;
    world.selectedBuilding = -1;
    world.staffOpen = false;
    return;
  }
  if (world.selectedSlot >= 0) {
    const types = Object.keys(BUILDINGS);
    const idx = ['1', '2', '3'].indexOf(k);
    if (idx >= 0 && types[idx]) build(world, world.selectedSlot, types[idx]);
    return;
  }
  if (world.selectedBuilding >= 0) {
    if (k === 'u') upgrade(world, world.selectedBuilding);
    if (k === 'x') sell(world, world.selectedBuilding);
  }
}
