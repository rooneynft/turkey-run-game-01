// The HUD: dense, readable at a glance — score, distance to the 1200 m goal,
// lives, the farmer's closing gap, the dash meter, the stage label, the
// progress bar, and big event banners. Four sides carry information so the
// cover frame reads as a complete game at thumbnail size.
import { CFG, PALETTE } from './config.js';

function bar(ctx, x, y, w, h, frac, fill, bg) {
  ctx.fillStyle = bg || 'rgba(0,0,0,0.45)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
}

function pill(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hudBg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
}

export function drawHUD(ctx, s) {
  const { W } = CFG;
  ctx.textBaseline = 'alphabetic';

  // Top-left: score + corn
  pill(ctx, 16, 14, 250, 64);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${String(s.score).padStart(6, '0')}`, 30, 42);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = PALETTE.corn;
  ctx.fillText(`🌽 ${s.corn}  •  BEST ${s.best}`, 30, 66);

  // Top-center: stage + progress to freedom. The pill is wide enough that
  // the FREEDOM label sits inside it, right-aligned on the stage-name line.
  pill(ctx, W / 2 - 230, 14, 460, 64);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.stageName, W / 2 - 30, 40);
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FREEDOM →', W / 2 + 218, 40);
  bar(ctx, W / 2 - 190, 52, 380, 10, s.distM / CFG.TARGET_M, PALETTE.hudBar);

  // Top-right: distance + lives
  pill(ctx, W - 266, 14, 250, 64);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(s.distM)} m / ${CFG.TARGET_M} m`, W - 30, 42);
  ctx.font = 'bold 24px sans-serif';
  let hearts = '';
  for (let i = 0; i < CFG.LIVES; i++) hearts += i < s.lives ? '♥ ' : '♡ ';
  ctx.fillStyle = s.lives <= 1 ? PALETTE.danger : '#ff5a4e';
  ctx.fillText(hearts.trim(), W - 30, 68);

  // Bottom-left: dash meter
  pill(ctx, 16, CFG.H - 66, 250, 50);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(s.dashReady ? 'DASH READY [SHIFT]' : 'DASH…', 30, CFG.H - 44);
  bar(ctx, 30, CFG.H - 36, 222, 10, s.dashFrac, s.dashReady ? '#7ad0ff' : '#8a8f98');

  // Bottom-right: farmer meter (how close Bram is)
  pill(ctx, W - 266, CFG.H - 66, 250, 50);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  const gapFrac = 1 - s.farmerGap / 320;
  ctx.fillText(s.farmerState === 'chase' ? '⚠ FARMER BRAM — RUN!' : 'FARMER BRAM', W - 252, CFG.H - 44);
  bar(ctx, W - 252, CFG.H - 36, 222, 10, gapFrac, s.farmerState === 'chase' ? PALETTE.danger : PALETTE.hudBar);

  // Bottom-center: controls hint
  ctx.fillStyle = 'rgba(46,26,8,0.65)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 150, CFG.H - 40, 300, 24, 10);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPACE jump  •  SHIFT dash  •  M sound', W / 2, CFG.H - 22);

  // Event banner (big, centre)
  if (s.banner && s.bannerT > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, s.bannerT * 2);
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(46,26,8,0.85)';
    ctx.strokeText(s.banner, W / 2, 210);
    ctx.fillStyle = s.bannerColor || '#fff6e0';
    ctx.fillText(s.banner, W / 2, 210);
    if (s.bannerSub) {
      ctx.font = 'bold 20px sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeText(s.bannerSub, W / 2, 244);
      ctx.fillStyle = '#fff6e0';
      ctx.fillText(s.bannerSub, W / 2, 244);
    }
    ctx.restore();
  }
}

export function drawTitle(ctx, best) {
  const { W, H } = CFG;
  ctx.fillStyle = 'rgba(46, 20, 4, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(46,26,8,0.9)';
  ctx.font = 'bold 92px sans-serif';
  ctx.strokeText('GOBBLE DASH', W / 2, 210);
  ctx.fillStyle = '#ffd94a';
  ctx.fillText('GOBBLE DASH', W / 2, 210);
  ctx.font = 'bold 30px sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeText('A turkey escape game — 3 stages, 1200 m', W / 2, 262);
  ctx.fillStyle = '#fff6e0';
  ctx.fillText('A turkey escape game — 3 stages, 1200 m', W / 2, 262);
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('Outrun Farmer Bram. Dodge the oven & the carving knives.', W / 2, 310);
  ctx.fillText('Grab corn. Hide behind haystacks. Reach freedom.', W / 2, 340);
  // Start button
  ctx.fillStyle = '#d92b1f';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 150, 400, 300, 70, 14);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('▶  START  [SPACE]', W / 2, 446);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#fff6e0';
  ctx.fillText('SPACE jump   •   SHIFT dash   •   M sound', W / 2, 510);
  if (best > 0) ctx.fillText(`BEST SCORE ${best}`, W / 2, 542);
}

export function drawEnd(ctx, won, score, distM, best, corn) {
  const { W, H } = CFG;
  ctx.fillStyle = won ? 'rgba(20, 60, 20, 0.5)' : 'rgba(60, 10, 4, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(46,26,8,0.9)';
  ctx.font = 'bold 84px sans-serif';
  const title = won ? 'ESCAPED!' : 'CAUGHT!';
  ctx.strokeText(title, W / 2, 210);
  ctx.fillStyle = won ? '#7ad07a' : '#ff6a4e';
  ctx.fillText(title, W / 2, 210);
  ctx.font = 'bold 28px sans-serif';
  ctx.lineWidth = 6;
  const sub = won
    ? 'The turkey made it past the farm — Thanksgiving is saved!'
    : 'Farmer Bram got his dinner. The turkey runs again.';
  ctx.strokeText(sub, W / 2, 262);
  ctx.fillStyle = '#fff6e0';
  ctx.fillText(sub, W / 2, 262);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${score}   •   ${Math.floor(distM)} m   •   🌽 ${corn}`, W / 2, 330);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`BEST ${Math.max(best, score)}`, W / 2, 368);
  // NEW BEST badge: the score just set (or tied) the best.
  if (score > 0 && score >= best) {
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 110, 388, 220, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#4a2c00';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('★ NEW BEST! ★', W / 2, 412);
  }
  ctx.fillStyle = '#d92b1f';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 180, 440, 360, 70, 14);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('↻  RUN AGAIN  [SPACE]', W / 2, 485);
}
