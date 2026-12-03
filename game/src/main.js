// Boot and the animation loop for Sunset Taco Plaza. The game runs on a fixed
// 60 Hz simulation step with rendering on requestAnimationFrame. With
// ?shot=<name>&seed=<n> in the URL the game stages that screenshot scene from a
// fresh world and draws it once, so a screenshot is a real render of the game.

import { FIELD, STEP } from './config.js';
import { handleClick, handleKey } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { makeWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const world = makeWorld(seed);
let staged = null;
if (shot) staged = stageShot(shot, world);

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${FIELD.width * scale}px`;
  canvas.style.height = `${FIELD.height * scale}px`;
  canvas.style.left = `${(window.innerWidth - FIELD.width * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - FIELD.height * scale) / 2}px`;
}
window.addEventListener('resize', resize);
resize();

canvas.addEventListener('pointerdown', (event) => {
  handleClick(world, canvas, event.clientX, event.clientY);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  handleKey(world, event.key);
});

let last = performance.now();
let accumulator = 0;
let elapsed = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += dt;
  while (accumulator >= STEP) {
    stepWorld(world, STEP);
    accumulator -= STEP;
  }
  elapsed += dt;
  draw(ctx, world, elapsed);
  status.textContent = `Day ${world.day}, $${world.money}, ${world.customers.length} guests in the plaza.`;
  requestAnimationFrame(frame);
}

if (staged) {
  // a staged screenshot: draw the scene once right away, then keep the loop
  // running so the frame stays live in the browser
  draw(ctx, world, 0);
}
requestAnimationFrame(frame);
