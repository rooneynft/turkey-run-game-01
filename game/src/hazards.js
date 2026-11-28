// Hazards and pickups, all placed by the seeded RNG as the run scrolls:
// the oven (a hot box with fire that hurts on touch), carving knives that
// fall from the sky, rolling pumpkins, and corn rows that pay score.
import { CFG, PALETTE } from './config.js';
import { rand, randInt } from './random.js';

export function createHazards(rng) {
  return {
    rng,
    items: [],
    nextSpawnM: 60,
    knifeTimer: 1.4,
    throwTimer: 3.0,
  };
}

function spawnRow(h, camM, kind) {
  const baseX = 1280 + 120;
  if (kind === 'corn') {
    const n = 4 + randInt(h.rng, 0, 2);
    const arc = h.rng() < 0.4;
    for (let i = 0; i < n; i++) {
      const x = baseX + i * 56;
      const y = arc ? CFG.GROUND_Y - 46 - Math.sin((i / (n - 1)) * Math.PI) * 130 : CFG.GROUND_Y - 46;
      h.items.push({ kind: 'corn', x, y, w: 34, h: 40, taken: false, bob: h.rng() * 6.28 });
    }
  } else if (kind === 'oven') {
    h.items.push({ kind: 'oven', x: baseX + 80, y: CFG.GROUND_Y - 74, w: 96, h: 148, fire: 0 });
  } else if (kind === 'pumpkin') {
    h.items.push({ kind: 'pumpkin', x: baseX + 60, y: CFG.GROUND_Y - 26, w: 52, h: 52, vx: -170, rot: 0 });
  } else if (kind === 'haystack') {
    h.items.push({ kind: 'haystack', x: baseX + 60, y: CFG.GROUND_Y - 52, w: 110, h: 104, hide: false });
  } else if (kind === 'rake') {
    // A garden rake lying tines-up: jump it, it trips the bird.
    h.items.push({ kind: 'rake', x: baseX + 60, y: CFG.GROUND_Y - 13, w: 64, h: 26 });
  }
}

function throwKnife(h, turkey) {
  // Kitchen only: a carving knife thrown horizontally at the turkey's height.
  h.items.push({
    kind: 'tknife', x: 1400, y: CFG.GROUND_Y - 46 - h.rng() * 130,
    w: 64, h: 18, vx: -(620 + h.rng() * 140), rot: -0.06,
  });
}

// Spawn odds per stage: the garden adds rakes, the kitchen adds ovens and
// thrown knives, and haystacks get rarer as the farm turns into a kitchen.
const SPAWN_TABLE = [
  // farmyard: corn, pumpkin, oven, haystack
  [['corn', 0.34], ['pumpkin', 0.52], ['oven', 0.68], ['haystack', 0.82], ['corn', 1]],
  // garden: corn, rake, pumpkin, haystack, oven
  [['corn', 0.30], ['rake', 0.52], ['pumpkin', 0.72], ['haystack', 0.84], ['oven', 0.90], ['corn', 1]],
  // kitchen: oven, corn, pumpkin, rake, haystack
  [['oven', 0.30], ['corn', 0.55], ['pumpkin', 0.70], ['rake', 0.80], ['haystack', 0.85], ['corn', 1]],
];

function pickSpawn(stageIdx, r) {
  for (const [kind, upto] of SPAWN_TABLE[stageIdx]) {
    if (r < upto) return kind;
  }
  return 'corn';
}

export function updateHazards(h, dt, camM, scrollPx, turkey, events, stageIdx, knifeBase) {
  // Spawn by distance so the layout is identical for a given seed.
  while (h.nextSpawnM < camM + 320) {
    const m = h.nextSpawnM;
    const r = h.rng();
    if (m < 120) spawnRow(h, camM, 'corn');
    else spawnRow(h, camM, pickSpawn(stageIdx, r));
    h.nextSpawnM += 55 + h.rng() * 70;
  }

  // Knives rain from the sky on a timer that quickens per stage.
  h.knifeTimer -= dt;
  if (h.knifeTimer <= 0) {
    const rate = Math.max(0.5, knifeBase * (1 - camM / 6000));
    h.knifeTimer = rate * (0.8 + h.rng() * 0.5);
    h.items.push({
      kind: 'knife', x: turkey.x + 260 + h.rng() * 500, y: -40,
      w: 18, h: 64, vy: 520 + h.rng() * 160, rot: 0.25 + h.rng() * 0.2, stuck: false,
    });
  }

  // Kitchen only: thrown knives fly in from the right at turkey height.
  if (stageIdx === 2) {
    h.throwTimer -= dt;
    if (h.throwTimer <= 0) {
      h.throwTimer = 3.2 + h.rng() * 1.4;
      throwKnife(h, turkey);
    }
  }

  for (let i = h.items.length - 1; i >= 0; i--) {
    const it = h.items[i];
    it.x -= scrollPx;
    if (it.kind === 'pumpkin') {
      it.x += it.vx * dt;
      it.rot += dt * 4;
    }
    if (it.kind === 'tknife') {
      it.x += it.vx * dt;
    }
    if (it.kind === 'knife' && !it.stuck) {
      it.y += it.vy * dt;
      it.rot += dt * 0.6;
      if (it.y >= CFG.GROUND_Y - 20) {
        it.y = CFG.GROUND_Y - 20;
        it.stuck = true;
      }
    }
    if (it.kind === 'oven') it.fire += dt * 9;
    if (it.kind === 'corn') it.bob += dt * 4;
    if (it.x < -220) {
      h.items.splice(i, 1);
      continue;
    }
    // Collisions with the turkey (skip while invulnerable).
    if (turkey.invuln <= 0) {
      const overlap =
        Math.abs(it.x - turkey.x) < (it.w + turkey.w) / 2 - 6 &&
        Math.abs(it.y - (turkey.y + 10)) < (it.h + turkey.h) / 2 - 8;
      if (overlap) {
        if (it.kind === 'corn' && !it.taken) {
          it.taken = true;
          h.items.splice(i, 1);
          events.corn++;
        } else if (it.kind === 'oven' || it.kind === 'knife' || it.kind === 'pumpkin' || it.kind === 'rake' || it.kind === 'tknife') {
          events.hit = it.kind;
          h.items.splice(i, 1);
        }
      }
    } else if (it.kind === 'corn' && !it.taken) {
      const overlap =
        Math.abs(it.x - turkey.x) < (it.w + turkey.w) / 2 - 6 &&
        Math.abs(it.y - (turkey.y + 10)) < (it.h + turkey.h) / 2 - 8;
      if (overlap) {
        it.taken = true;
        h.items.splice(i, 1);
        events.corn++;
      }
    }
  }
}

export function drawHazards(ctx, h) {
  for (const it of h.items) {
    if (it.kind === 'corn') {
      const bobY = Math.sin(it.bob) * 4;
      ctx.save();
      ctx.translate(it.x, it.y + bobY);
      ctx.fillStyle = '#3f7a2e';
      ctx.beginPath();
      ctx.ellipse(-8, -14, 5, 14, -0.4, 0, Math.PI * 2);
      ctx.ellipse(8, -14, 5, 14, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160, 110, 10, 0.6)';
      ctx.lineWidth = 1.5;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(k * 6, -14);
        ctx.lineTo(k * 6, 14);
        ctx.stroke();
      }
      ctx.restore();
    } else if (it.kind === 'oven') {
      ctx.save();
      ctx.translate(it.x, it.y);
      // Fire licking out of the open door
      const fl = Math.sin(it.fire) * 6;
      ctx.fillStyle = PALETTE.ovenFire;
      ctx.beginPath();
      ctx.moveTo(-26, 74);
      ctx.quadraticCurveTo(-34 + fl, 20, -18, 44);
      ctx.quadraticCurveTo(-8, 10 + fl, 0, 44);
      ctx.quadraticCurveTo(10, 16 - fl, 20, 44);
      ctx.quadraticCurveTo(30 - fl, 24, 26, 74);
      ctx.closePath();
      ctx.fill();
      // Body
      ctx.fillStyle = PALETTE.oven;
      ctx.fillRect(-48, -74, 96, 148);
      ctx.fillStyle = '#55555f';
      ctx.fillRect(-48, -74, 96, 16);
      // Door window + HOT label
      ctx.fillStyle = '#ffb347';
      ctx.fillRect(-30, -44, 60, 40);
      ctx.fillStyle = '#2e1a08';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', 0, -52);
      // Legs
      ctx.fillStyle = '#22222a';
      ctx.fillRect(-44, 74, 10, 12);
      ctx.fillRect(34, 74, 10, 12);
      ctx.restore();
    } else if (it.kind === 'pumpkin') {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      ctx.fillStyle = '#e8762a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85a14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#3f7a2e';
      ctx.fillRect(-3, -30, 6, 12);
      ctx.restore();
    } else if (it.kind === 'knife') {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      ctx.fillStyle = PALETTE.knife;
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(9, 8);
      ctx.lineTo(-9, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-6, 8, 12, 20);
      ctx.restore();
    } else if (it.kind === 'tknife') {
      // Thrown flat: blade points left, handle right, slight tilt.
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      ctx.fillStyle = PALETTE.knife;
      ctx.beginPath();
      ctx.moveTo(-32, 0);
      ctx.lineTo(6, -8);
      ctx.lineTo(6, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(6, -7, 18, 14);
      ctx.restore();
    } else if (it.kind === 'rake') {
      // Tines-up rake: a wooden handle with a metal head of four tines.
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.strokeStyle = '#8a5a28';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-32, 8);
      ctx.lineTo(28, 8);
      ctx.stroke();
      ctx.strokeStyle = '#9aa0ab';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(28, 8);
      ctx.lineTo(28, -14);
      ctx.moveTo(20, 8);
      ctx.lineTo(20, -14);
      ctx.moveTo(12, 8);
      ctx.lineTo(12, -14);
      ctx.moveTo(4, 8);
      ctx.lineTo(4, -14);
      ctx.stroke();
      ctx.strokeStyle = '#6e7278';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(2, -14);
      ctx.lineTo(30, -14);
      ctx.stroke();
      ctx.restore();
    } else if (it.kind === 'haystack') {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.moveTo(-55, 52);
      ctx.quadraticCurveTo(-50, -40, 0, -52);
      ctx.quadraticCurveTo(50, -40, 55, 52);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 2;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(k * 18, -44 + Math.abs(k) * 8);
        ctx.lineTo(k * 22, 48);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
