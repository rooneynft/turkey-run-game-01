// The farmer: a four-state guard (patrol / suspicious / chase / search) who
// watches the farm with a vision cone. He remembers where he last saw the
// turkey, so two of them can close in from both sides. Suspicion rises faster
// the closer the bird is, and a loud dash nearby makes him look.
import { CFG, PALETTE } from './config.js';

export const FARMER_PATROL = 'patrol';
export const FARMER_SUSPICIOUS = 'suspicious';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';

export function createFarmer(x) {
  return {
    x,
    y: CFG.GROUND_Y - 52,
    w: 64,
    h: 104,
    state: FARMER_CHASE,
    suspicion: 0.85,
    lastSeenX: 320,
    sinceSeen: 0,
    searchTimeLeft: 0,
    walkPhase: 0,
    sightRange: 520,
    sightHalfAngle: 0.62,
    patrolSpeed: 300,
    chaseSpeed: 352,
    searchSpeed: 320,
    suspiciousSpeed: 330,
  };
}

// The stage sets the farmer's pace: each stage's chase speed comes from
// STAGES, the other states trail it by a fixed step so the ramp stays fair.
export function setFarmerPace(f, chase) {
  f.chaseSpeed = chase;
  f.suspiciousSpeed = chase - 22;
  f.searchSpeed = chase - 32;
  f.patrolSpeed = chase - 52;
}

function angleDelta(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function farmerCanSee(f, tx, ty) {
  const dx = tx - f.x;
  const dy = ty - f.y;
  const dist = Math.hypot(dx, dy);
  if (dist > f.sightRange) return false;
  const ang = Math.atan2(dy, dx);
  // The farmer faces right while chasing; his cone follows his movement.
  const facing = 0;
  if (Math.abs(angleDelta(facing, ang)) > f.sightHalfAngle && dist > 120) return false;
  return true;
}

export function updateFarmer(f, turkey, dt, audio, onSpotted) {
  const sees = farmerCanSee(f, turkey.x, turkey.y);
  if (sees) {
    const dist = Math.abs(turkey.x - f.x);
    const gain = 0.55 * (1.6 - (dist / f.sightRange) * 0.9);
    f.suspicion = Math.min(1, f.suspicion + gain * dt);
    f.lastSeenX = turkey.x;
    f.sinceSeen = 0;
    if (f.suspicion >= 0.6 && f.state !== FARMER_CHASE) {
      f.state = FARMER_CHASE;
      if (onSpotted) onSpotted();
      audio.alarm();
    } else if (f.suspicion >= 0.3 && f.state === FARMER_PATROL) {
      f.state = FARMER_SUSPICIOUS;
    }
  } else {
    f.sinceSeen += dt;
    f.suspicion = Math.max(0, f.suspicion - 0.25 * dt);
    if (f.state === FARMER_CHASE && f.sinceSeen > 2.2) {
      f.state = FARMER_SEARCH;
      f.searchTimeLeft = 2.4;
    } else if (f.state === FARMER_SUSPICIOUS && f.suspicion < 0.3) {
      f.state = FARMER_PATROL;
    }
  }

  // Gap dynamics: the turkey's escape speed pushes the gap open, the
  // farmer's speed closes it. Clean running slowly loses ground (chase is
  // a touch faster than the run); a dash or a stumble swings it hard.
  const ve = turkey.stumble > 0 ? 0 : turkey.dashTime > 0 ? 720 : 340;
  const vf =
    f.state === FARMER_CHASE ? f.chaseSpeed :
    f.state === FARMER_SUSPICIOUS ? f.suspiciousSpeed :
    f.state === FARMER_SEARCH ? f.searchSpeed : f.patrolSpeed;
  const gap = turkey.x - f.x;
  const newGap = Math.max(20, Math.min(420, gap + (ve - vf) * dt));
  f.x = turkey.x - newGap;
  f.walkPhase += Math.abs(vf - ve) * dt / 26;
  if (f.state === FARMER_SEARCH) {
    f.searchTimeLeft -= dt;
    if (f.searchTimeLeft <= 0) {
      f.state = FARMER_PATROL;
      f.suspicion = 0;
    }
  }
}

export function farmerHearDash(f, x) {
  if (Math.abs(f.x - x) > 420) return;
  if (f.state === FARMER_CHASE) return;
  f.lastSeenX = x;
  f.suspicion = Math.max(f.suspicion, 0.35);
  if (f.state === FARMER_PATROL) f.state = FARMER_SUSPICIOUS;
}

export function drawFarmer(ctx, f) {
  const legSwing = Math.sin(f.walkPhase) * 12;
  ctx.save();
  ctx.translate(f.x, f.y);

  // Vision cone (only when hunting, faint so the scene stays readable)
  if (f.state === FARMER_CHASE || f.state === FARMER_SUSPICIOUS) {
    ctx.save();
    ctx.globalAlpha = f.state === FARMER_CHASE ? 0.16 : 0.09;
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.arc(0, -40, f.sightRange, -f.sightHalfAngle, f.sightHalfAngle);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Legs
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 28);
  ctx.lineTo(-8 + legSwing, 52);
  ctx.moveTo(8, 28);
  ctx.lineTo(8 - legSwing, 52);
  ctx.stroke();

  // Body (overalls + shirt)
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-22, -18, 44, 48);
  ctx.fillStyle = PALETTE.farmerPants;
  ctx.fillRect(-22, 8, 44, 22);
  ctx.fillStyle = '#d8b13c';
  ctx.fillRect(-22, 8, 44, 5);
  // Arms (one holds a pitchfork)
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(18, -10);
  ctx.lineTo(34, 6);
  ctx.stroke();
  // Pitchfork
  ctx.strokeStyle = '#8a8f98';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, 6);
  ctx.lineTo(52, -52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(44, -58);
  ctx.lineTo(52, -74);
  ctx.moveTo(52, -58);
  ctx.lineTo(52, -76);
  ctx.moveTo(60, -58);
  ctx.lineTo(52, -74);
  ctx.stroke();

  // Head + hat
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -34, 16, 0, Math.PI * 2);
  ctx.fill();
  // Moustache
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-10, -28, 20, 5);
  // Straw hat
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -46, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -50, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Suspicion mark
  if (f.state === FARMER_CHASE) {
    ctx.fillStyle = '#d92b1f';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -78);
  } else if (f.state === FARMER_SUSPICIOUS) {
    ctx.fillStyle = '#e8a13c';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 0, -78);
  }

  ctx.restore();
}
