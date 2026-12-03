// The plaza simulation: money, days, slots, buildings, staff, customers and the daily
// ledger. Everything here is pure state plus a fixed-step update, so a staged
// screenshot can play the rules forward from a fresh world and land on the same frame.

import {
  BUILDINGS,
  CUSTOMER,
  DAY_SECONDS,
  SLOTS,
  STAFF,
  START_MONEY,
  STEP,
  UPGRADE_COST,
} from './config.js';
import { intBetween, makeRandom, pick } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PROFIT = 'profit';

const CUSTOMER_COLORS = ['#ffd166', '#7ee081', '#7ab8ff', '#ff9ecf', '#ffb347'];
const CUSTOMER_NAMES = ['Mia', 'Leo', 'Ana', 'Kai', 'Zoe', 'Max', 'Lia', 'Noa'];

export function makeWorld(seed) {
  return {
    seed,
    random: makeRandom(seed),
    money: START_MONEY,
    day: 1,
    dayTime: 0,
    screen: SCREEN_TITLE,
    slots: SLOTS.map(() => null),
    staff: { cook: 0, server: 0, cleaner: 0 },
    customers: [],
    coins: [],
    log: [],
    dayIncome: 0,
    dayWages: 0,
    dayUpkeep: 0,
    lastProfit: null,
    spawnTimer: 1.2,
    selectedSlot: -1,
    selectedBuilding: -1,
    staffOpen: false,
    profitOpen: false,
    bestDay: 0,
  };
}

export function resetWorld(world) {
  const fresh = makeWorld(world.seed);
  Object.assign(world, fresh);
}

/** Earnings of one building per served customer, with level and staff bonuses. */
export function buildingEarn(world, building) {
  const base = BUILDINGS[building.type].earn;
  const levelBonus = 1 + 0.5 * (building.level - 1);
  const tipBonus = 1 + 0.1 * world.staff.cleaner;
  return Math.round(base * levelBonus * tipBonus);
}

export function staffCount(world) {
  return world.staff.cook + world.staff.server + world.staff.cleaner;
}

export function canBuild(world, slotIndex, type) {
  if (world.slots[slotIndex]) return false;
  return world.money >= BUILDINGS[type].cost;
}

export function build(world, slotIndex, type) {
  if (!canBuild(world, slotIndex, type)) return false;
  world.money -= BUILDINGS[type].cost;
  world.slots[slotIndex] = { type, level: 1, busyUntil: 0, served: 0 };
  world.selectedSlot = -1;
  world.log.unshift(`Built a ${BUILDINGS[type].name} for $${BUILDINGS[type].cost}`);
  return true;
}

export function upgradeCost(building) {
  return UPGRADE_COST * building.level;
}

export function upgrade(world, slotIndex) {
  const building = world.slots[slotIndex];
  if (!building) return false;
  const cost = upgradeCost(building);
  if (world.money < cost) return false;
  world.money -= cost;
  building.level += 1;
  world.log.unshift(`Upgraded ${BUILDINGS[building.type].name} to Lv ${building.level}`);
  return true;
}

export function sell(world, slotIndex) {
  const building = world.slots[slotIndex];
  if (!building) return false;
  const refund = Math.floor(BUILDINGS[building.type].cost / 2);
  world.money += refund;
  world.slots[slotIndex] = null;
  world.selectedBuilding = -1;
  world.log.unshift(`Sold ${BUILDINGS[building.type].name} for $${refund}`);
  return true;
}

export function hire(world, kind) {
  const wage = STAFF[kind].wage;
  if (world.money < wage) return false;
  world.money -= wage;
  world.staff[kind] += 1;
  world.log.unshift(`Hired a ${STAFF[kind].name} ($${wage}/day)`);
  return true;
}

export function dailyWages(world) {
  return world.staff.cook * STAFF.cook.wage
    + world.staff.server * STAFF.server.wage
    + world.staff.cleaner * STAFF.cleaner.wage;
}

export function dailyUpkeep(world) {
  return world.slots.reduce(
    (sum, b) => sum + (b ? BUILDINGS[b.type].upkeep : 0),
    0,
  );
}

/** How many customers may be served at once: 2 base, +1 per server. */
export function serveCapacity(world) {
  return 2 + world.staff.server;
}

function spawnCustomer(world) {
  const built = world.slots
    .map((b, i) => (b ? i : -1))
    .filter((i) => i >= 0);
  if (built.length === 0) return;
  const slotIndex = pick(world.random, built);
  const slot = SLOTS[slotIndex];
  const x = slot.x + slot.w / 2;
  const y = slot.y + slot.h + 26;
  world.customers.push({
    name: pick(world.random, CUSTOMER_NAMES),
    color: pick(world.random, CUSTOMER_COLORS),
    x: intBetween(world.random, 40, 1240),
    y: 690,
    targetX: x,
    targetY: y,
    slotIndex,
    state: 'walk',
    wait: 0,
    pay: 0,
  });
}

function stepCustomer(world, customer, dt) {
  const slot = SLOTS[customer.slotIndex];
  const building = world.slots[customer.slotIndex];
  if (!building) {
    customer.state = 'leave';
  }
  if (customer.state === 'walk') {
    const dx = customer.targetX - customer.x;
    const dy = customer.targetY - customer.y;
    const dist = Math.hypot(dx, dy);
    const step = CUSTOMER.walkSpeed * dt;
    if (dist <= step) {
      customer.x = customer.targetX;
      customer.y = customer.targetY;
      customer.state = 'queue';
    } else {
      customer.x += (dx / dist) * step;
      customer.y += (dy / dist) * step;
    }
    return;
  }
  if (customer.state === 'queue') {
    const serving = world.customers.filter(
      (c) => c.slotIndex === customer.slotIndex && c.state === 'serve',
    ).length;
    const capacity = serveCapacity(world);
    const myTurn = world.customers
      .filter((c) => c.slotIndex === customer.slotIndex && c.state === 'queue')
      .indexOf(customer) < capacity - serving;
    if (building && myTurn && serving < capacity) {
      customer.state = 'serve';
      customer.wait = CUSTOMER.serveSeconds * (world.staff.cook > 0 ? 0.75 : 1);
    }
    return;
  }
  if (customer.state === 'serve') {
    customer.wait -= dt;
    if (customer.wait <= 0 && building) {
      const pay = buildingEarn(world, building);
      customer.pay = pay;
      world.money += pay;
      world.dayIncome += pay;
      building.served += 1;
      building.busyUntil = world.dayTime;
      world.coins.push({ x: customer.x, y: customer.y - 30, life: 0.9, amount: pay });
      customer.state = 'leave';
    }
    return;
  }
  // leave: walk down and off the plaza
  customer.y += CUSTOMER.walkSpeed * dt;
}

export function endDay(world) {
  const wages = dailyWages(world);
  const upkeep = dailyUpkeep(world);
  world.money -= wages + upkeep;
  world.dayWages = wages;
  world.dayUpkeep = upkeep;
  const profit = world.dayIncome - wages - upkeep;
  world.lastProfit = {
    day: world.day,
    income: world.dayIncome,
    wages,
    upkeep,
    profit,
  };
  if (world.dayIncome > world.bestDay) world.bestDay = world.dayIncome;
  world.log.unshift(`Day ${world.day} closed: +$${world.dayIncome} -$${wages + upkeep} = $${profit}`);
  world.day += 1;
  world.dayTime = 0;
  world.dayIncome = 0;
  world.customers = [];
  world.screen = SCREEN_PROFIT;
  world.profitOpen = true;
}

export function nextDay(world) {
  world.screen = SCREEN_PLAY;
  world.profitOpen = false;
  world.staffOpen = false;
}

export function startGame(world) {
  world.screen = SCREEN_PLAY;
}

/** Advance the simulation by one fixed step. */
export function stepWorld(world, dt) {
  if (world.screen !== SCREEN_PLAY) return;
  world.dayTime += dt;
  if (world.dayTime >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  const builtCount = world.slots.filter(Boolean).length;
  const interval = Math.max(
    CUSTOMER.minInterval,
    CUSTOMER.baseInterval - 0.25 * (world.day - 1) - 0.3 * builtCount,
  );
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnCustomer(world);
    world.spawnTimer = interval * (0.7 + world.random() * 0.6);
  }
  for (const customer of [...world.customers]) stepWorldCustomer(world, customer, dt);
  world.customers = world.customers.filter((c) => c.y < 730);
  for (const coin of world.coins) coin.life -= dt;
  world.coins = world.coins.filter((c) => c.life > 0);
}

function stepWorldCustomer(world, customer, dt) {
  stepCustomer(world, customer, dt);
}

/** Run the simulation forward a fixed number of seconds, in fixed steps. */
export function fastForward(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) stepWorld(world, STEP);
}
