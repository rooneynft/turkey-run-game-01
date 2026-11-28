// The farmyard scenery: a sunset sky, sun, drifting clouds, two parallax
// hill layers, the red barn, fences and haystacks placed by the seeded RNG.
// Scenery scrolls slower than the gameplay so the run feels deep.
import { CFG, PALETTE, STAGES, THEMES } from './config.js';
import { rand, randInt } from './random.js';

export function createWorld(rng) {
  const clouds = [];
  for (let i = 0; i < 7; i++) {
    clouds.push({ x: rand(rng, 0, 1280), y: rand(rng, 40, 190), s: rand(rng, 0.6, 1.4), v: rand(rng, 6, 16) });
  }
  // Birds crossing the sky so the mid-sky isn't empty on the cover.
  const birds = [];
  for (let i = 0; i < 5; i++) {
    birds.push({ x: rand(rng, 0, 1280), y: rand(rng, 80, 260), s: rand(rng, 0.7, 1.3), v: rand(rng, 10, 26) });
  }
  const fences = [];
  for (let x = 0; x < 5200; x += 260) {
    fences.push({ x, broken: rng() < 0.25 });
  }
  const stacks = [];
  for (let x = 500; x < 5200; x += 700 + rand(rng, 0, 300)) {
    stacks.push({ x, s: rand(rng, 0.8, 1.2) });
  }
  // Garden only: pumpkin patches that sit on the ground between the hedges.
  const patches = [];
  for (let x = 700; x < 5200; x += 900 + rand(rng, 0, 400)) {
    patches.push({ x, n: 2 + randInt(rng, 0, 2) });
  }
  return { rng, clouds, birds, fences, stacks, patches, hillOff: 0 };
}

export function drawWorld(ctx, w, camX, dt, stageIdx) {
  const stage = STAGES[stageIdx] || STAGES[0];
  const theme = THEMES[stage.theme];
  if (stage.theme === 'kitchen') {
    drawKitchen(ctx, w, camX, dt, theme);
    return;
  }
  drawOutdoor(ctx, w, camX, dt, stage, theme);
}

function drawOutdoor(ctx, w, camX, dt, stage, theme) {
  const { W, H, GROUND_Y } = CFG;
  const garden = stage.theme === 'garden';
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(0.55, theme.skyMid);
  sky.addColorStop(1, theme.skyLow);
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

  // Birds crossing the sky (fill the mid-sky so the cover isn't empty up top)
  ctx.strokeStyle = 'rgba(46,26,8,0.7)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const b of w.birds) {
    b.x -= b.v * dt;
    if (b.x < -40) { b.x = W + 40; b.y = 80 + ((b.y * 7) % 180); }
    const s = b.s;
    ctx.beginPath();
    ctx.moveTo(b.x - 11 * s, b.y - 4 * s);
    ctx.lineTo(b.x, b.y + 2 * s);
    ctx.lineTo(b.x + 11 * s, b.y - 4 * s);
    ctx.stroke();
  }

  // Far hills
  ctx.fillStyle = theme.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 40) {
    const wx = x + camX * 0.2;
    ctx.lineTo(x, GROUND_Y - 70 - Math.sin(wx * 0.004) * 46 - Math.sin(wx * 0.0013) * 30);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (!garden) {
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
  } else {
    // Garden arch (parallax 0.45, world x 900): wooden posts, vine top.
    const archX = 900 - camX * 0.45;
    if (archX > -260 && archX < W + 260) {
      ctx.save();
      ctx.translate(archX, GROUND_Y);
      ctx.fillStyle = '#6e4a22';
      ctx.fillRect(-110, -150, 18, 150);
      ctx.fillRect(92, -150, 18, 150);
      ctx.beginPath();
      ctx.moveTo(-118, -150);
      ctx.quadraticCurveTo(0, -210, 118, -150);
      ctx.lineTo(100, -150);
      ctx.quadraticCurveTo(0, -192, -100, -150);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3f7a2e';
      for (let i = 0; i < 7; i++) {
        const ax = -90 + i * 30;
        ctx.beginPath();
        ctx.arc(ax, -168 - Math.sin(i * 1.3) * 8, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e8762a';
      ctx.beginPath();
      ctx.arc(-40, -172, 6, 0, Math.PI * 2);
      ctx.arc(50, -166, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Near hills
  ctx.fillStyle = theme.hillNear;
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
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = theme.groundTop;
  ctx.fillRect(0, GROUND_Y, W, 10);
  ctx.fillStyle = theme.grass;
  for (let x = -((camX * 1) % 46); x < W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x + 6, GROUND_Y - 12);
    ctx.lineTo(x + 12, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  if (!garden) {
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
  } else {
    // Hedges in place of fences, plus flower rows on the ground.
    const hedgeSpan = 5200;
    for (const f of w.fences) {
      const x = (((f.x - camX) % hedgeSpan) + hedgeSpan) % hedgeSpan - 200;
      ctx.fillStyle = '#2e5d23';
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y - 22, 72, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f7a2e';
      ctx.beginPath();
      ctx.ellipse(x - 24, GROUND_Y - 30, 34, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 26, GROUND_Y - 28, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const flowerColors = ['#e84a6a', '#ffd94a', '#fff6e0', '#e8762a'];
    for (let x = -((camX * 1) % 90); x < W; x += 90) {
      const col = flowerColors[Math.floor(x / 90) % 4];
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + 20, GROUND_Y + 46, 5, 0, Math.PI * 2);
      ctx.arc(x + 62, GROUND_Y + 72, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3f7a2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 20, GROUND_Y + 51);
      ctx.lineTo(x + 20, GROUND_Y + 62);
      ctx.moveTo(x + 62, GROUND_Y + 77);
      ctx.lineTo(x + 62, GROUND_Y + 88);
      ctx.stroke();
    }
    // Pumpkin patches sitting on the ground.
    for (const p of w.patches) {
      const x = (((p.x - camX * 0.85) % 5200) + 5200) % 5200 - 200;
      for (let i = 0; i < p.n; i++) {
        const px = x + i * 44 - (p.n - 1) * 22;
        ctx.fillStyle = '#e8762a';
        ctx.beginPath();
        ctx.ellipse(px, GROUND_Y - 12, 20, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3f7a2e';
        ctx.fillRect(px - 2, GROUND_Y - 32, 4, 8);
      }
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

function drawKitchen(ctx, w, camX, dt, theme) {
  const { W, H, GROUND_Y } = CFG;
  // Warm cream wall
  const wall = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  wall.addColorStop(0, theme.skyTop);
  wall.addColorStop(1, theme.skyLow);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, GROUND_Y);
  // Wainscot band along the wall base
  ctx.fillStyle = '#c09a62';
  ctx.fillRect(0, GROUND_Y - 120, W, 120);
  ctx.fillStyle = '#a8764a';
  ctx.fillRect(0, GROUND_Y - 120, W, 8);

  // Window with the sunset farm outside (world-anchored, parallax 0.3)
  const winSpan = 1500;
  for (let wx = 0; wx < winSpan * 2; wx += winSpan) {
    const x = (((wx - camX * 0.3) % (winSpan * 2)) + winSpan * 2) % (winSpan * 2) - 300;
    if (x < -260 || x > W + 60) continue;
    ctx.fillStyle = '#6e4a22';
    ctx.fillRect(x - 10, 110, 220, 260);
    const sky = ctx.createLinearGradient(0, 120, 0, 360);
    sky.addColorStop(0, '#ff8f2e');
    sky.addColorStop(1, '#ffd27a');
    ctx.fillStyle = sky;
    ctx.fillRect(x, 120, 200, 240);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(x + 140, 180, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a86f2c';
    ctx.beginPath();
    ctx.moveTo(x, 360);
    ctx.lineTo(x + 60, 300);
    ctx.lineTo(x + 130, 360);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e4a22';
    ctx.fillRect(x + 96, 120, 8, 240);
    ctx.fillRect(x, 236, 200, 8);
  }

  // Wall shelf with plates and a jar (world-anchored, fills the bare band
  // between the window and the wainscot so the kitchen wall isn't empty).
  const shelfSpan = 900;
  for (let sx = 0; sx < shelfSpan * 2; sx += shelfSpan) {
    const x = (((sx - camX * 0.5) % (shelfSpan * 2)) + shelfSpan * 2) % (shelfSpan * 2) - 200;
    if (x < -420 || x > W + 40) continue;
    ctx.fillStyle = '#6e4a22';
    ctx.fillRect(x, 430, 380, 12);
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(x, 442, 380, 4);
    ctx.fillStyle = '#4a2c12';
    ctx.fillRect(x + 20, 446, 10, 26);
    ctx.fillRect(x + 350, 446, 10, 26);
    const plateColors = ['#d94f30', '#e8a13c', '#3f7a4e', '#c98a3d'];
    for (let i = 0; i < 4; i++) {
      const px = x + 44 + i * 64;
      ctx.fillStyle = plateColors[i];
      ctx.beginPath();
      ctx.arc(px, 414, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6e0';
      ctx.beginPath();
      ctx.arc(px, 414, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = plateColors[i];
      ctx.beginPath();
      ctx.arc(px, 414, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x + 322, 396, 34, 34);
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(x + 328, 388, 22, 8);
  }

  // Hanging pots and pans from the top
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 3;
  for (const px of [180, 560, 1180]) {
    const x = (((px - camX * 0.15) % 1400) + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 64);
    ctx.stroke();
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath();
    ctx.arc(x, 92, 26, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(x - 26, 92, 52, 8);
  }

  // Long wooden table along the wall base, red-checkered cloth
  ctx.fillStyle = '#6e4a22';
  ctx.fillRect(0, GROUND_Y - 66, W, 66);
  ctx.fillStyle = '#b03030';
  ctx.fillRect(0, GROUND_Y - 66, W, 18);
  ctx.fillStyle = '#fff6e0';
  for (let x = 12; x < W; x += 48) {
    ctx.fillRect(x, GROUND_Y - 66, 16, 18);
  }

  // Tiled floor (checker, scrolls with the run)
  const tile = 46;
  for (let x = -((camX * 1) % (tile * 2)); x < W; x += tile) {
    for (let y = GROUND_Y; y < H; y += tile) {
      const col = (Math.floor((x + camX) / tile) + Math.floor(y / tile)) % 2 === 0;
      ctx.fillStyle = col ? '#a8764a' : '#8a5a34';
      ctx.fillRect(x, y, tile, tile);
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, W, 6);
}
