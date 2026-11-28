// GOBBLE DASH — a turkey escape game. The turkey runs right through the
// farmyard; Farmer Bram chases from the left with a four-state guard AI
// (patrol / suspicious / chase / search) and a vision cone; the oven burns,
// carving knives rain, pumpkins roll, and corn pays score. Reach 1200 m to
// escape Thanksgiving dinner. Title → run → caught or escaped → restart.
import { CFG, STAGES, stageAt } from './config.js';
import { mulberry32, hashSeed } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createParticles } from './particles.js';
import { createTurkey, updateTurkey, drawTurkey } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, farmerHearDash, setFarmerPace } from './farmer.js';
import { createHazards, updateHazards, drawHazards } from './hazards.js';
import { createWorld, drawWorld } from './world.js';
import { drawHUD, drawTitle, drawEnd } from './hud.js';
import { getShot, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CFG.W;
canvas.height = CFG.H;

const input = createInput(canvas);
const audio = createAudio();
const particles = createParticles();
window.__game = null; // debug hook (set below): lets a test read mode / distance / gap live
const SEED = hashSeed('gobble-dash-farmyard');

const state = {
  mode: 'title', // title | play | end
  won: false,
  distM: 0,
  score: 0,
  corn: 0,
  lives: CFG.LIVES,
  best: 0,
  stageName: STAGES[0].name,
  stageIdx: 0,
  camX: 420,
  time: 0,
  banner: '',
  bannerSub: '',
  bannerColor: '#fff6e0',
  bannerT: 0,
  shake: 0,
  turkey: createTurkey(),
  farmer: null,
  hazards: null,
  world: null,
  rng: null,
};
window.__game = state;

function resetRun(seedStr) {
  state.rng = mulberry32(hashSeed(seedStr || 'gobble-dash-farmyard'));
  state.world = createWorld(state.rng);
  state.hazards = createHazards(state.rng);
  state.turkey = createTurkey();
  state.farmer = createFarmer(state.turkey.x - CFG.FARMER_START_GAP);
  state.distM = 0;
  state.score = 0;
  state.corn = 0;
  state.lives = CFG.LIVES;
  state.stageIdx = 0;
  state.stageName = STAGES[0].name;
  setFarmerPace(state.farmer, STAGES[0].farmerChase);
  // Title backdrop: scroll past the first haystack so the bird stands clear.
  state.camX = 420;
  state.time = 0;
  state.banner = 'RUN! THANKSGIVING IS COMING!';
  state.bannerSub = 'Farmer Bram is behind you';
  state.bannerColor = '#ffd94a';
  state.bannerT = 2.2;
  state.shake = 0;
  particles.clear();
}

function startRun() {
  resetRun('gobble-dash-farmyard');
  // Gameplay starts at distance zero, even though the title sat at camX 420.
  state.camX = 0;
  state.mode = 'play';
  audio.unlock();
  audio.gobble();
}

function endRun(won) {
  state.mode = 'end';
  state.won = won;
  state.best = Math.max(state.best, state.score);
  try {
    localStorage.setItem('gobble-dash-best', String(state.best));
  } catch (e) { /* storage may be blocked; best score is a bonus, not a need */ }
  if (won) audio.win();
  else audio.lose();
}

function onCaught() {
  state.lives = 0;
  particles.feathers(state.turkey.x, state.turkey.y, 26, '#e8a13c');
  state.shake = 0.5;
  endRun(false);
}

function onHit(kind) {
  state.lives--;
  state.turkey.invuln = 1.6;
  state.turkey.stumble = 0.5;
  // The farmer lunges 70 px closer on a hit, but never past the catch line.
  state.farmer.x = Math.min(state.farmer.x + 70, state.turkey.x - CFG.FARMER_CATCH_GAP - 4);
  state.shake = 0.35;
  particles.burst(state.turkey.x, state.turkey.y, '#ff7a1a');
  particles.feathers(state.turkey.x, state.turkey.y, 10, '#e8a13c');
  audio.hit();
  if (state.lives <= 0) {
    onCaught();
  } else {
    const label =
      kind === 'oven' ? 'OUCH — THE OVEN BITES!' :
      kind === 'knife' ? 'OUCH — A KNIFE!' :
      kind === 'rake' ? 'OUCH — A RAKE!' :
      kind === 'tknife' ? 'OUCH — THROWN KNIFE!' : 'OUCH — PUMPKIN!';
    state.banner = label;
    state.bannerSub = `${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left — keep running!`;
    state.bannerColor = '#ff6a4e';
    state.bannerT = 1.6;
  }
}

function step(dt) {
  state.time += dt;
  if (state.bannerT > 0) state.bannerT -= dt;
  if (state.shake > 0) state.shake -= dt;
  particles.update(dt);

  if (state.mode === 'title') {
    state.turkey.runPhase += dt * 6;
    if (input.takeJump() || input.takeClick().fresh) startRun();
    return;
  }
  if (state.mode === 'end') {
    if (input.takeJump() || input.takeClick().fresh) startRun();
    return;
  }

  // Play mode.
  const dashWas = state.turkey.dashTime > 0;
  updateTurkey(state.turkey, input, dt, audio);
  if (state.turkey.dashTime > 0 && !dashWas) {
    farmerHearDash(state.farmer, state.turkey.x);
    particles.dust(state.turkey.x - 20, CFG.GROUND_Y, 6);
  }

  const speed = state.turkey.dashTime > 0 ? CFG.DASH_SPEED : CFG.RUN_SPEED;
  const scrollPx = speed * dt;
  state.camX += scrollPx;
  state.distM = state.camX / 30;
  state.score = Math.floor(state.distM) + state.corn * CFG.CORN_SCORE;
  if (state.turkey.stumble > 0) state.turkey.stumble -= dt;

  // Stage gates: crossing 400 m / 800 m swaps the scenery, the hazards
  // and the farmer's pace, with a gate banner like the winners do.
  const newStage = stageAt(state.distM);
  if (newStage !== state.stageIdx) {
    state.stageIdx = newStage;
    state.stageName = STAGES[newStage].name;
    setFarmerPace(state.farmer, STAGES[newStage].farmerChase);
    state.banner = newStage === 1 ? '🌻 TO THE GARDEN — BRAM IS FASTER!' : '🔥 INTO THE KITCHEN — WATCH THE OVEN! 🔥';
    state.bannerSub = newStage === 1 ? 'Rakes underfoot — jump them' : 'Ovens, falling knives, thrown knives';
    state.bannerColor = newStage === 1 ? '#b8d96a' : '#ff9a3c';
    state.bannerT = 2.4;
    audio.alarm();
  }

  updateFarmer(state.farmer, state.turkey, dt, audio, () => {
    state.banner = '⚠ BRAM IS ONTO YOU — RUN! ⚠';
    state.bannerSub = 'Farmer Bram is closing in';
    state.bannerColor = '#ffd94a';
    state.bannerT = 1.8;
  });

  const events = { corn: 0, hit: null };
  updateHazards(state.hazards, dt, state.distM, scrollPx, state.turkey, events, state.stageIdx, STAGES[state.stageIdx].knifeBase);
  if (events.corn > 0) {
    state.corn += events.corn;
    audio.pickup();
    particles.sparkle(state.turkey.x + 20, state.turkey.y - 10, '#ffd94a');
  }
  if (events.hit) onHit(events.hit);

  // Caught? The farmer's gap closes when the turkey slows (hit) or idles.
  const gap = state.turkey.x - state.farmer.x;
  if (gap <= CFG.FARMER_CATCH_GAP && state.mode === 'play') {
    onCaught();
  }

  // Escaped? 1200 m through three stages behind the bird.
  if (state.distM >= CFG.TARGET_M && state.mode === 'play') {
    particles.feathers(state.turkey.x, state.turkey.y, 20, '#ffd94a');
    endRun(true);
  }

  // M toggles sound.
  if (input.down('KeyM')) {
    audio.toggleMute();
    input.keys.delete('KeyM');
  }
}

function render() {
  const { W, H, GROUND_Y } = CFG;
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 10 * state.shake, (Math.random() - 0.5) * 8 * state.shake);
  }
  drawWorld(ctx, state.world, state.camX, 0.016, state.stageIdx);
  drawHazards(ctx, state.hazards);
  drawFarmer(ctx, state.farmer);
  drawTurkey(ctx, state.turkey);
  particles.draw(ctx);

  if (state.mode === 'play') {
    drawHUD(ctx, {
      score: state.score,
      corn: state.corn,
      best: state.best,
      stageName: state.stageName,
      distM: state.distM,
      lives: state.lives,
      dashReady: state.turkey.dashCd <= 0,
      dashFrac: 1 - Math.max(0, state.turkey.dashCd) / CFG.DASH_COOLDOWN,
      farmerGap: Math.max(0, state.turkey.x - state.farmer.x),
      farmerState: state.farmer.state,
      banner: state.banner,
      bannerSub: state.bannerSub,
      bannerColor: state.bannerColor,
      bannerT: state.bannerT,
    });
  } else if (state.mode === 'title') {
    drawTitle(ctx, state.best);
  } else {
    drawEnd(ctx, state.won, state.score, state.distM, state.best, state.corn);
  }
  ctx.restore();
}

// Boot.
try {
  state.best = Number(localStorage.getItem('gobble-dash-best') || 0);
} catch (e) { /* no storage, no problem */ }
resetRun('gobble-dash-farmyard');
state.mode = 'title';

const shot = getShot();
const autoplay = new URLSearchParams(window.location.search).get('autoplay') === '1';
if (shot) {
  // Staged frame: freeze the world and render once, deterministically.
  applyShot(state, shot);
  state.turkey.runPhase = 2.4;
  render();
  window.__shotReady = true;
} else {
  if (autoplay) startRun();
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    render();
    window.__shotReady = true;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
