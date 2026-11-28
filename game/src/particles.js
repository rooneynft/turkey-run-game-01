// Lightweight particle system: feathers, dust puffs, corn sparkles, impact bursts.
// Particles carry their own life; the game spawns them and forgets them.
export function createParticles() {
  const list = [];

  function add(p) {
    p.life = p.maxLife;
    list.push(p);
    if (list.length > 320) list.splice(0, list.length - 320);
  }

  return {
    feathers(x, y, n, color) {
      for (let i = 0; i < n; i++) {
        add({
          kind: 'feather', x, y,
          vx: (Math.random() - 0.5) * 220 - 60, vy: -Math.random() * 160 - 40,
          size: 5 + Math.random() * 7, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8,
          color: color || '#e8a13c', maxLife: 0.9 + Math.random() * 0.5, grav: 420,
        });
      }
    },
    dust(x, y, n) {
      for (let i = 0; i < n; i++) {
        add({
          kind: 'dust', x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 90 - 40, vy: -Math.random() * 60 - 10,
          size: 6 + Math.random() * 10, rot: 0, vr: 0,
          color: 'rgba(214, 178, 120, 0.55)', maxLife: 0.5 + Math.random() * 0.4, grav: -40,
        });
      }
    },
    sparkle(x, y, color) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        add({
          kind: 'spark', x, y,
          vx: Math.cos(a) * (60 + Math.random() * 80), vy: Math.sin(a) * (60 + Math.random() * 80),
          size: 3 + Math.random() * 3, rot: 0, vr: 0,
          color: color || '#ffd94a', maxLife: 0.45, grav: 0,
        });
      }
    },
    burst(x, y, color) {
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 120 + Math.random() * 220;
        add({
          kind: 'spark', x, y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
          size: 3 + Math.random() * 4, rot: 0, vr: 0,
          color: color || '#ff7a1a', maxLife: 0.5 + Math.random() * 0.3, grav: 500,
        });
      }
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        p.vy += p.grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.vx *= 1 - 1.6 * dt;
      }
    },
    draw(ctx) {
      for (const p of list) {
        const a = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.kind === 'feather') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'dust') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * (1.6 - a * 0.6), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        }
        ctx.restore();
      }
    },
    clear() {
      list.length = 0;
    },
  };
}
