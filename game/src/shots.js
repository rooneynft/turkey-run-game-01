// Deterministic screenshot staging: `?shot=start|play|oven|end` puts the game
// into an exact, repeatable frame so screenshots are real renders of the code
// and byte-stable across runs. Without a shot param the game plays normally.
import { CFG } from './config.js';

export function getShot() {
  const q = new URLSearchParams(window.location.search);
  return q.get('shot') || '';
}

export function applyShot(state, shot) {
  // Scroll the backdrop so no background haystack sits on the turkey.
  state.camX = 420;
  // Staged frames never run step(), so set the stage explicitly here —
  // the world theme, the stage label and the hazards all follow stageIdx.
  // state: { mode, distM, score, corn, lives, turkey, farmer, hazards, banner... }
  if (shot === 'start') {
    state.mode = 'title';
    state.stageIdx = 0;
    state.stageName = 'STAGE 1 — THE FARMYARD';
    state.turkey.y = CFG.GROUND_Y - 46;
    return;
  }
  if (shot === 'play') {
    state.mode = 'play';
    state.stageIdx = 0;
    state.stageName = 'STAGE 1 — THE FARMYARD';
    state.distM = 318;
    state.score = 468;
    state.corn = 6;
    state.lives = 3;
    state.farmer.x = state.turkey.x - 190;
    state.farmer.state = 'chase';
    state.farmer.suspicion = 0.9;
    state.banner = '⚠ BRAM IS ONTO YOU — RUN! ⚠';
    state.bannerSub = 'Farmer Bram is closing in';
    state.bannerColor = '#ffd94a';
    state.bannerT = 99;
    state.hazards.items.push(
      { kind: 'oven', x: 980, y: CFG.GROUND_Y - 74, w: 96, h: 148, fire: 1.2 },
      { kind: 'knife', x: 760, y: 300, w: 18, h: 64, vy: 0, rot: 0.3, stuck: false },
      { kind: 'corn', x: 560, y: CFG.GROUND_Y - 46, w: 34, h: 40, taken: false, bob: 0.5 },
      { kind: 'corn', x: 616, y: CFG.GROUND_Y - 46, w: 34, h: 40, taken: false, bob: 1.1 },
      { kind: 'corn', x: 672, y: CFG.GROUND_Y - 46, w: 34, h: 40, taken: false, bob: 1.7 },
      { kind: 'pumpkin', x: 1120, y: CFG.GROUND_Y - 26, w: 52, h: 52, vx: 0, rot: 0.4 },
    );
    return;
  }
  if (shot === 'oven') {
    // The kitchen frame: stage 3, two ovens, a falling knife, a stuck knife
    // and a thrown knife flying in at turkey height.
    state.mode = 'play';
    state.stageIdx = 2;
    state.stageName = 'STAGE 3 — THE KITCHEN';
    state.distM = 847;
    state.score = 1197;
    state.corn = 14;
    state.lives = 2;
    state.farmer.x = state.turkey.x - 150;
    state.farmer.state = 'chase';
    state.farmer.suspicion = 1;
    state.banner = '🔥 THE KITCHEN — WATCH THE OVEN! 🔥';
    state.bannerSub = 'Knives from above, fire below';
    state.bannerColor = '#ff9a3c';
    state.bannerT = 99;
    state.hazards.items.push(
      { kind: 'oven', x: 880, y: CFG.GROUND_Y - 74, w: 96, h: 148, fire: 2.1 },
      { kind: 'oven', x: 1080, y: CFG.GROUND_Y - 74, w: 96, h: 148, fire: 0.4 },
      { kind: 'knife', x: 700, y: 180, w: 18, h: 64, vy: 0, rot: 0.2, stuck: false },
      { kind: 'knife', x: 1010, y: CFG.GROUND_Y - 20, w: 18, h: 64, vy: 0, rot: 0.1, stuck: true },
      { kind: 'tknife', x: 1220, y: CFG.GROUND_Y - 60, w: 64, h: 18, vx: 0, rot: -0.06 },
      { kind: 'corn', x: 520, y: CFG.GROUND_Y - 46, w: 34, h: 40, taken: false, bob: 0.2 },
      { kind: 'pumpkin', x: 1220, y: CFG.GROUND_Y - 26, w: 52, h: 52, vx: 0, rot: 0.9 },
    );
    return;
  }
  if (shot === 'end') {
    state.mode = 'end';
    state.won = true;
    state.stageIdx = 2;
    state.stageName = 'STAGE 3 — THE KITCHEN';
    state.distM = 1200;
    state.score = 1725;
    state.corn = 21;
    state.lives = 2;
    return;
  }
}
