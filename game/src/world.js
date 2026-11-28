// The farmyard scenery: a sunset sky, sun, drifting clouds, two parallax
// hill layers, the red barn, fences and haystacks placed by the seeded RNG.
// Scenery scrolls slower than the gameplay so the run feels deep.
import { CFG, PALETTE } from './config.js';
import { rand } from './random.js';

export function createWorld(rng) {
  const clouds = [];
  for (let i = 0; i < 7; i++) {
    clouds.push({ x: rand(rng, 0, 1280), y: rand(rng, 40, 190), s: rand(rng, 0.6, 1.4), v: rand(rng, 6, 16) });
  }
  const fences = [];
  for (let x = 0; x < 5200; x += 260) {
    fences.push({ x, broken: rng() < 0.25 });
  }
  const stacks = [];
  for (let x = 500; x < 5200; x += 700 + rand(rng, 0, 300)) {
    stacks.push({ x, s: rand(rng, 0.8, 1.2) });
  }
  return { rng, clouds, fences, stacks, hillOff: 0 };
}

export function drawWorld(ctx, w, camX, dt) {
  const { W, H, GROUND_Y } = CFG;
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND_Y);

  // Sun
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1050, 110, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
  ctx.beginPath();
  ctx.arc(1050, 110, 84, 0, Math.PI * 2);
  ctx.fill();

  // Clouds
  ctx.fillStyle = PALETTE.cloud;
  for (const c of w.clouds) {
    c.x -= c.v * dt;
    if (c.x < -160) c.x = W + 120;
    const x = c.x;
    const y = c.y;
    const s = c.s;
    ctx.beginPath();
    ctx.ellipse(x, y, 52 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 34 * s, y + 8 * s, 34 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 36 * s, y + 8 * s, 36 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 40) {
    const wx = x + camX * 0.2;
    ctx.lineTo(x, GROUND_Y - 70 - Math.sin(wx * 0.004) * 46 - Math.sin(wx * 0.0013) * 30);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // The red barn (parallax 0.45, sits at world x 900)
  const barnX = 900 - camX * 0.45;
  if (barnX > -320 && barnX < W + 320) {
    ctx.save();
    ctx.translate(barnX, GROUND_Y);
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(-130, -190, 260, 190);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(-146, -190);
    ctx.lineTo(0, -268);
    ctx.lineTo(146, -190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5e1414';
    ctx.fillRect(-34, -92, 68, 92);
    ctx.strokeStyle = '#e8d8b0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-34, -92);
    ctx.lineTo(34, 0);
    ctx.moveTo(34, -92);
    ctx.lineTo(-34, 0);
    ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.arc(0, -220, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.barn;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BARN', 0, -160);
    ctx.restore();
  }

  // Near hills
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 40) {
    const wx = x + camX * 0.5;
    ctx.lineTo(x, GROUND_Y - 26 - Math.sin(wx * 0.006 + 2) * 18);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Ground
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, W, 10);
  ctx.fillStyle = PALETTE.grass;
  for (let x = -((camX * 1) % 46); x < W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x + 6, GROUND_Y - 12);
    ctx.lineTo(x + 12, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Fences (world-anchored, wrapping so the farmyard never runs out)
  ctx.strokeStyle = PALETTE.fence;
  ctx.lineWidth = 6;
  const fenceSpan = 5200;
  for (const f of w.fences) {
    const x = (((f.x - camX) % fenceSpan) + fenceSpan) % fenceSpan - 200;
    ctx.beginPath();
    ctx.moveTo(x - 60, GROUND_Y - 34);
    ctx.lineTo(x + 60, GROUND_Y - 34);
    ctx.moveTo(x - 60, GROUND_Y - 62);
    ctx.lineTo(x + 60, GROUND_Y - 62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 58, GROUND_Y - 76);
    ctx.lineTo(x - 58, GROUND_Y);
    ctx.moveTo(x + 58, GROUND_Y - 76);
    ctx.lineTo(x + 58, GROUND_Y);
    ctx.stroke();
    if (f.broken) {
      ctx.beginPath();
      ctx.moveTo(x + 20, GROUND_Y - 62);
      ctx.lineTo(x + 34, GROUND_Y - 30);
      ctx.stroke();
    }
  }

  // Background haystacks (wrapping)
  for (const s of w.stacks) {
    const x = (((s.x - camX * 0.85) % 5200) + 5200) % 5200 - 200;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.scale(s.s, s.s);
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.quadraticCurveTo(-64, -52, 0, -66);
    ctx.quadraticCurveTo(64, -52, 70, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
