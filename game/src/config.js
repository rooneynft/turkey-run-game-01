// GOBBLE DASH — configuration: one place for every number the game tunes by.
// All sizes in canvas pixels, all speeds in pixels per second, distances in metres.
export const CFG = {
  W: 1280,
  H: 720,
  GROUND_Y: 620,
  GRAVITY: 2600,
  JUMP_V: 980,
  RUN_SPEED: 340,
  DASH_SPEED: 720,
  DASH_TIME: 0.22,
  DASH_COOLDOWN: 1.6,
  TARGET_M: 1200,
  METER_PX: 4.2,
  LIVES: 3,
  CORN_SCORE: 25,
  FARMER_START_GAP: 260,
  FARMER_CATCH_GAP: 46,
};

export const PALETTE = {
  skyTop: '#ff8f2e',
  skyMid: '#ffb347',
  skyLow: '#ffd27a',
  sun: '#fff3b0',
  cloud: 'rgba(255, 244, 214, 0.85)',
  hillFar: '#c98a3d',
  hillNear: '#a86f2c',
  ground: '#7a4a21',
  groundTop: '#9c6b33',
  grass: '#5d8a3c',
  barn: '#b03030',
  barnRoof: '#7e1f1f',
  fence: '#8a5a28',
  hay: '#e8b93c',
  hayDark: '#c99a26',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: ['#d94f30', '#e8a13c', '#3f7a4e', '#c98a3d', '#8a4a8a'],
  turkeyHead: '#d94f30',
  turkeyBeak: '#e8a13c',
  farmerShirt: '#3f6fb0',
  farmerPants: '#4a3a28',
  farmerHat: '#e8c93c',
  farmerSkin: '#e8b88a',
  oven: '#3a3a44',
  ovenFire: '#ff7a1a',
  knife: '#d8dde6',
  knifeHandle: '#5a2e1a',
  corn: '#ffd94a',
  text: '#2e1a08',
  textLight: '#fff6e0',
  hudBg: 'rgba(46, 26, 8, 0.72)',
  hudBar: '#ffd94a',
  danger: '#d92b1f',
  ok: '#3f9a4e',
};

export const STAGES = [
  // Data-driven stages: the farmer gets faster, the knives fall quicker,
  // and each stage adds its own hazard. Distance bands are in metres.
  { name: 'STAGE 1 — THE FARMYARD', startM: 0, endM: 400, farmerChase: 352, knifeBase: 1.1, theme: 'farm' },
  { name: 'STAGE 2 — THE GARDEN', startM: 400, endM: 800, farmerChase: 362, knifeBase: 0.9, theme: 'garden' },
  { name: 'STAGE 3 — THE KITCHEN', startM: 800, endM: 1200, farmerChase: 372, knifeBase: 0.7, theme: 'kitchen' },
];

export function stageAt(distM) {
  if (distM < STAGES[1].startM) return 0;
  if (distM < STAGES[2].startM) return 1;
  return 2;
}

// Per-stage scenery palettes. Farm keeps the trial's sunset; the garden
// turns green-gold with hedges; the kitchen moves indoors to warm cream.
export const THEMES = {
  farm: {
    skyTop: '#ff8f2e', skyMid: '#ffb347', skyLow: '#ffd27a',
    hillFar: '#c98a3d', hillNear: '#a86f2c',
    ground: '#7a4a21', groundTop: '#9c6b33', grass: '#5d8a3c',
  },
  garden: {
    skyTop: '#8fc24e', skyMid: '#b8d96a', skyLow: '#ffe9a0',
    hillFar: '#6a9a44', hillNear: '#4e7d33',
    ground: '#5a3d1e', groundTop: '#7a5a30', grass: '#3f7a2e',
  },
  kitchen: {
    skyTop: '#f2d8a0', skyMid: '#f7e3b8', skyLow: '#fbeecb',
    hillFar: '#d8b078', hillNear: '#c09a62',
    ground: '#8a5a34', groundTop: '#a8764a', grass: '#7a5a30',
  },
};
