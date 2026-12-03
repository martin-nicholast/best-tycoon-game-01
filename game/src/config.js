// Every tuning number and colour in one place for Sunset Taco Plaza, a tycoon game
// about building a food plaza. The playfield is a fixed 1280x720 logical area; the
// renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** One in-game day lasts this many seconds of play. */
export const DAY_SECONDS = 45;

export const START_MONEY = 300;

/** The six buildable slots on the plaza, in two rows of three. */
export const SLOTS = [
  { x: 150, y: 210, w: 240, h: 150 },
  { x: 520, y: 210, w: 240, h: 150 },
  { x: 890, y: 210, w: 240, h: 150 },
  { x: 150, y: 400, w: 240, h: 150 },
  { x: 520, y: 400, w: 240, h: 150 },
  { x: 890, y: 400, w: 240, h: 150 },
];

/** Building types: cost to build, coins earned per served customer, upkeep per day. */
export const BUILDINGS = {
  taco: {
    name: 'Taco Stand',
    short: 'TACO',
    cost: 60,
    earn: 8,
    upkeep: 4,
    color: '#e8734a',
    roof: '#c94f2e',
    blurb: 'Cheap, fast, loved by all',
  },
  juice: {
    name: 'Juice Bar',
    short: 'JUICE',
    cost: 120,
    earn: 14,
    upkeep: 8,
    color: '#4fbf7a',
    roof: '#2f8f57',
    blurb: 'Fresh juice, happy wallets',
  },
  arcade: {
    name: 'Arcade',
    short: 'ARCADE',
    cost: 250,
    earn: 22,
    upkeep: 14,
    color: '#7a6ff0',
    roof: '#5548c8',
    blurb: 'Loud, bright, big spenders',
  },
};

/** Upgrade: +1 level costs this, and each level adds +50% earnings. */
export const UPGRADE_COST = 90;

/** Staff types: wage per day and what they do for the plaza. */
export const STAFF = {
  cook: { name: 'Cook', wage: 15, blurb: 'Serves 25% faster' },
  server: { name: 'Server', wage: 12, blurb: '+1 customer at a time' },
  cleaner: { name: 'Cleaner', wage: 10, blurb: '+10% tips' },
};

/** Customers arrive this often (seconds), faster as days pass and with more buildings. */
export const CUSTOMER = {
  baseInterval: 3.2,
  minInterval: 1.1,
  walkSpeed: 90,
  serveSeconds: 2.4,
};

export const PALETTE = {
  skyTop: '#2b3a67',
  skyBottom: '#e8734a',
  sun: '#ffd166',
  ground: '#3d2b4f',
  plaza: '#57406b',
  slot: '#6b5280',
  slotEdge: '#8d74a8',
  panel: '#241d33',
  panelEdge: '#4a3a66',
  text: '#fff3e0',
  muted: '#c9b8d9',
  money: '#ffd166',
  good: '#7ee081',
  bad: '#ff7a6e',
  button: '#e8734a',
  buttonEdge: '#c94f2e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
