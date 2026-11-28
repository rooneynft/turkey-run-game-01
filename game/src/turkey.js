// The turkey: a plump bird that runs, jumps and dashes. Drawn from canvas
// shapes — a round body, a fan of coloured tail feathers, a red head with a
// wattle, and two orange legs that scissor as it runs.
import { CFG, PALETTE } from './config.js';

export function createTurkey() {
  return {
    x: 320,
    y: CFG.GROUND_Y - 46,
    w: 74,
    h: 92,
    vy: 0,
    onGround: true,
    runPhase: 0,
    dashTime: 0,
    dashCd: 0,
    invuln: 0,
    blink: 0,
  };
}

export function updateTurkey(t, input, dt, audio) {
  const speed = t.dashTime > 0 ? CFG.DASH_SPEED : CFG.RUN_SPEED;
  t.runPhase += dt * (speed / 34);
  if (t.dashTime > 0) t.dashTime -= dt;
  if (t.dashCd > 0) t.dashCd -= dt;
  if (t.invuln > 0) {
    t.invuln -= dt;
    t.blink += dt * 22;
  }

  if (input.takeDash() && t.dashCd <= 0 && t.onGround) {
    t.dashTime = CFG.DASH_TIME;
    t.dashCd = CFG.DASH_COOLDOWN;
    audio.dash();
  }
  if (input.takeJump() && t.onGround) {
    t.vy = -CFG.JUMP_V;
    t.onGround = false;
    audio.jump();
  }
  if (!t.onGround) {
    t.vy += CFG.GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= CFG.GROUND_Y - 46) {
      t.y = CFG.GROUND_Y - 46;
      t.vy = 0;
      t.onGround = true;
    }
  }
}

export function drawTurkey(ctx, t) {
  if (t.invuln > 0 && Math.floor(t.blink) % 2 === 0) return;
  const legSwing = Math.sin(t.runPhase) * 14;
  const bob = t.onGround ? Math.abs(Math.sin(t.runPhase)) * -3 : 0;
  ctx.save();
  ctx.translate(t.x, t.y + bob);

  // Legs
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 38);
  ctx.lineTo(-8 + legSwing, 46);
  ctx.moveTo(8, 38);
  ctx.lineTo(8 - legSwing, 46);
  ctx.stroke();

  // Tail fan — seven feathers, spread wide so the bird reads as a turkey
  // even at thumbnail size.
  const tailColors = PALETTE.turkeyTail;
  for (let i = 0; i < 7; i++) {
    const ang = (-1.15 + i * 0.383) - Math.PI / 2;
    ctx.save();
    ctx.translate(-26, -6);
    ctx.rotate(ang + Math.PI / 2 + 0.35);
    ctx.fillStyle = tailColors[i % tailColors.length];
    ctx.beginPath();
    ctx.ellipse(0, -24, 10, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(6, 2, 20, 26, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(6, 2, 20, -0.6, 1.2);
  ctx.stroke();

  // Head + beak + wattle
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(26, -38, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(38, -40);
  ctx.lineTo(54, -35);
  ctx.lineTo(38, -31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c22e2e';
  ctx.beginPath();
  ctx.ellipse(34, -26, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(30, -42, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(31, -43, 1.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
