// Every pixel of Sunset Taco Plaza: the title screen, the plaza with its buildable
// slots, the money/day strip, the staff panel and the end-of-day profit screen.
// All art is drawn shapes on one canvas, no images, no network.

import { BUILDINGS, FIELD, PALETTE, SLOTS, STAFF, UPGRADE_COST } from './config.js';
import { SCREEN_PROFIT, SCREEN_TITLE, buildingEarn, dailyUpkeep, dailyWages, upgradeCost } from './world.js';

export { SCREEN_TITLE };

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700' : '400'} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawBuilding(ctx, slot, building, t) {
  const def = BUILDINGS[building.type];
  const bob = building.type === 'arcade' ? Math.sin(t * 3 + slot.x) * 2 : 0;
  ctx.fillStyle = def.color;
  roundRect(ctx, slot.x + 14, slot.y + 30 + bob, slot.w - 28, slot.h - 46, 10);
  ctx.fill();
  // roof
  ctx.fillStyle = def.roof;
  ctx.beginPath();
  ctx.moveTo(slot.x + 8, slot.y + 36 + bob);
  ctx.lineTo(slot.x + slot.w / 2, slot.y + 6 + bob);
  ctx.lineTo(slot.x + slot.w - 8, slot.y + 36 + bob);
  ctx.closePath();
  ctx.fill();
  // door + window
  ctx.fillStyle = '#241d33';
  ctx.fillRect(slot.x + slot.w / 2 - 16, slot.y + slot.h - 52, 32, 36);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(slot.x + 26, slot.y + 52 + bob, 34, 26);
  ctx.fillRect(slot.x + slot.w - 60, slot.y + 52 + bob, 34, 26);
  text(ctx, def.short, slot.x + slot.w / 2, slot.y + slot.h - 8, 15, PALETTE.text, 'center', true);
  text(ctx, `Lv ${building.level}`, slot.x + slot.w - 12, slot.y + 18 + bob, 13, PALETTE.money, 'right', true);
  if (building.served > 0) {
    text(ctx, `${building.served} served`, slot.x + 14, slot.y + 18 + bob, 12, PALETTE.muted, 'left');
  }
}

function drawCustomer(ctx, customer, t) {
  const hop = customer.state === 'walk' ? Math.abs(Math.sin(t * 10 + customer.x)) * 4 : 0;
  ctx.fillStyle = customer.color;
  ctx.beginPath();
  ctx.arc(customer.x, customer.y - 14 - hop, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(customer.x - 8, customer.y - 6 - hop, 16, 16);
  if (customer.state === 'serve') {
    text(ctx, '…', customer.x, customer.y - 34 - hop, 16, PALETTE.text, 'center', true);
  }
  if (customer.pay > 0 && customer.state === 'leave') {
    text(ctx, `+$${customer.pay}`, customer.x, customer.y - 34, 13, PALETTE.money, 'center', true);
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 20, 14, 1240, 56, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'SUNSET TACO PLAZA', 40, 42, 22, PALETTE.text, 'left', true);
  text(ctx, `💰 $${world.money}`, 310, 42, 22, PALETTE.money, 'left', true);
  text(ctx, `📅 Day ${world.day}`, 500, 42, 20, PALETTE.text, 'left', true);
  const dayLeft = Math.max(0, Math.ceil(45 - world.dayTime));
  text(ctx, `⏳ ${dayLeft}s left`, 640, 42, 20, PALETTE.text, 'left', true);
  text(ctx, `👥 ${world.customers.length} guests`, 790, 42, 20, PALETTE.text, 'left', true);
  text(ctx, `Today +$${world.dayIncome}`, 960, 42, 20, PALETTE.good, 'left', true);
  text(ctx, '[S] Staff', 1210, 42, 15, PALETTE.muted, 'right');
}

function drawSlot(ctx, world, index, t) {
  const slot = SLOTS[index];
  const building = world.slots[index];
  ctx.fillStyle = PALETTE.slot;
  roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 12);
  ctx.fill();
  ctx.strokeStyle = world.selectedSlot === index || world.selectedBuilding === index
    ? PALETTE.money
    : PALETTE.slotEdge;
  ctx.lineWidth = world.selectedSlot === index || world.selectedBuilding === index ? 4 : 2;
  ctx.stroke();
  if (building) {
    drawBuilding(ctx, slot, building, t);
  } else {
    text(ctx, '+ BUILD', slot.x + slot.w / 2, slot.y + slot.h / 2 - 12, 20, PALETTE.muted, 'center', true);
    text(ctx, `Slot ${index + 1}`, slot.x + slot.w / 2, slot.y + slot.h / 2 + 16, 14, PALETTE.muted, 'center');
  }
}

function drawBuildMenu(ctx, world) {
  const index = world.selectedSlot;
  if (index < 0) return;
  const slot = SLOTS[index];
  const x = Math.min(slot.x, 1280 - 560);
  const y = slot.y + slot.h + 8;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, 540, 108, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `Build on Slot ${index + 1} — pick a shop:`, x + 16, y + 22, 16, PALETTE.text, 'left', true);
  let bx = x + 16;
  for (const [type, def] of Object.entries(BUILDINGS)) {
    const afford = world.money >= def.cost;
    ctx.fillStyle = afford ? def.color : '#5a4a6e';
    roundRect(ctx, bx, y + 40, 164, 56, 8);
    ctx.fill();
    text(ctx, def.name, bx + 82, y + 56, 14, PALETTE.text, 'center', true);
    text(ctx, `$${def.cost}  •  $${def.earn}/guest`, bx + 82, y + 78, 13, PALETTE.text, 'center');
    bx += 172;
  }
}

function drawBuildingPanel(ctx, world) {
  const index = world.selectedBuilding;
  if (index < 0) return;
  const building = world.slots[index];
  if (!building) return;
  const def = BUILDINGS[building.type];
  const x = 340;
  const y = 580;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, 600, 84, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `${def.name} Lv ${building.level} — earns $${buildingEarn(world, building)}/guest`, x + 16, y + 24, 17, PALETTE.text, 'left', true);
  text(ctx, `${building.served} guests served  •  upkeep $${def.upkeep}/day`, x + 16, y + 50, 14, PALETTE.muted, 'left');
  const up = upgradeCost(building);
  ctx.fillStyle = world.money >= up ? PALETTE.button : '#5a4a6e';
  roundRect(ctx, x + 420, y + 52, 80, 24, 6);
  ctx.fill();
  text(ctx, `⬆ Upgrade $${up}`, x + 460, y + 64, 12, PALETTE.text, 'center', true);
  ctx.fillStyle = '#5a4a6e';
  roundRect(ctx, x + 508, y + 52, 80, 24, 6);
  ctx.fill();
  text(ctx, `Sell $${Math.floor(def.cost / 2)}`, x + 548, y + 64, 12, PALETTE.text, 'center', true);
}

function drawStaffPanel(ctx, world) {
  ctx.fillStyle = 'rgba(20, 14, 32, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const x = 340;
  const y = 120;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, 600, 420, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '👥 STAFF — your plaza crew', x + 300, y + 36, 22, PALETTE.text, 'center', true);
  text(ctx, `Wages today: $${dailyWages(world)}  •  Upkeep: $${dailyUpkeep(world)}`, x + 300, y + 66, 15, PALETTE.muted, 'center');
  let rowY = y + 110;
  for (const [kind, def] of Object.entries(STAFF)) {
    const count = world.staff[kind];
    ctx.fillStyle = '#3a2c55';
    roundRect(ctx, x + 30, rowY, 540, 72, 10);
    ctx.fill();
    text(ctx, `${def.name} × ${count}`, x + 50, rowY + 22, 18, PALETTE.text, 'left', true);
    text(ctx, def.blurb, x + 50, rowY + 48, 14, PALETTE.muted, 'left');
    ctx.fillStyle = world.money >= def.wage ? PALETTE.button : '#5a4a6e';
    roundRect(ctx, x + 420, rowY + 20, 120, 32, 8);
    ctx.fill();
    text(ctx, `Hire $${def.wage}/day`, x + 480, rowY + 36, 13, PALETTE.text, 'center', true);
    rowY += 88;
  }
  text(ctx, 'Click a Hire button to add staff  •  [S] or click outside to close', x + 300, y + 396, 14, PALETTE.muted, 'center');
}

function drawProfit(ctx, world) {
  const p = world.lastProfit;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 340, 110, 600, 460, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `📈 DAY ${p ? p.day : world.day - 1} — PROFIT REPORT`, 640, 150, 24, PALETTE.text, 'center', true);
  const rows = [
    ['Guests served today', `$${p ? p.income : 0}`, PALETTE.good],
    ['Staff wages', `-$${p ? p.wages : 0}`, PALETTE.bad],
    ['Building upkeep', `-$${p ? p.upkeep : 0}`, PALETTE.bad],
    ['Best day income so far', `$${world.bestDay}`, PALETTE.money],
  ];
  let ry = 210;
  for (const [label, value, color] of rows) {
    text(ctx, label, 380, ry, 18, PALETTE.text, 'left');
    text(ctx, value, 900, ry, 18, color, 'right', true);
    ry += 46;
  }
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(380, ry + 6);
  ctx.lineTo(900, ry + 6);
  ctx.stroke();
  const profit = p ? p.profit : 0;
  text(ctx, 'PROFIT', 380, ry + 44, 22, PALETTE.text, 'left', true);
  text(ctx, `$${profit}`, 900, ry + 44, 26, profit >= 0 ? PALETTE.good : PALETTE.bad, 'right', true);
  text(ctx, profit >= 0 ? 'A good day at the plaza! ☀️' : 'A bad month you could have avoided — cut costs!', 640, ry + 92, 16, PALETTE.muted, 'center');
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, 490, ry + 118, 300, 52, 10);
  ctx.fill();
  text(ctx, '▶  START DAY ' + world.day, 640, ry + 145, 20, PALETTE.text, 'center', true);
  text(ctx, 'Press N or click the button', 640, ry + 196, 14, PALETTE.muted, 'center');
}

function drawTitle(ctx, world, t) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(640, 300, 90 + Math.sin(t) * 4, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '🌮 SUNSET TACO PLAZA', 640, 150, 54, PALETTE.text, 'center', true);
  text(ctx, 'Build the busiest food plaza on the coast', 640, 205, 22, '#ffe9a8', 'center');
  text(ctx, 'Build shops • Hire staff • Serve guests • Bank the profit', 640, 420, 20, PALETTE.text, 'center');
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, 490, 470, 300, 60, 12);
  ctx.fill();
  text(ctx, '▶  START YOUR PLAZA', 640, 501, 22, PALETTE.text, 'center', true);
  text(ctx, 'Click or press Enter  •  3 shop types  •  6 slots  •  45s days', 640, 580, 15, PALETTE.muted, 'center');
  text(ctx, `Best day income: $${world.bestDay}`, 640, 616, 15, PALETTE.money, 'center');
}

export function draw(ctx, world, t) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world, t);
    return;
  }
  // plaza backdrop
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, '#4a3560');
  g.addColorStop(1, PALETTE.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.plaza;
  roundRect(ctx, 100, 180, 1080, 400, 18);
  ctx.fill();
  // walkway
  ctx.fillStyle = '#6b5280';
  ctx.fillRect(0, 620, FIELD.width, 100);
  for (let i = 0; i < SLOTS.length; i += 1) drawSlot(ctx, world, i, t);
  for (const customer of world.customers) drawCustomer(ctx, customer, t);
  for (const coin of world.coins) {
    ctx.globalAlpha = Math.max(0, coin.life);
    text(ctx, `+$${coin.amount}`, coin.x, coin.y - (0.9 - coin.life) * 30, 15, PALETTE.money, 'center', true);
    ctx.globalAlpha = 1;
  }
  drawHud(ctx, world);
  drawBuildMenu(ctx, world);
  drawBuildingPanel(ctx, world);
  if (world.staffOpen) drawStaffPanel(ctx, world);
  if (world.screen === SCREEN_PROFIT) {
    ctx.fillStyle = 'rgba(20, 14, 32, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawProfit(ctx, world);
  }
  // first-time hint
  if (world.day === 1 && world.slots.every((b) => !b) && !world.staffOpen) {
    text(ctx, '👆 Click an empty slot to build your first shop!', 640, 640, 18, PALETTE.money, 'center', true);
  }
}
