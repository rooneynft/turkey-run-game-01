// Keyboard + mouse input. Jump and dash are edge-triggered (a press counts once),
// movement keys are level-triggered. Clicks are reported with canvas coordinates.
export function createInput(canvas) {
  const keys = new Set();
  const queue = { jump: 0, dash: 0 };
  const click = { x: 0, y: 0, fresh: false };

  function keyOf(e) {
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') queue.jump++;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') queue.dash++;
    }
    keys.add(keyOf(e));
  });
  window.addEventListener('keyup', (e) => keys.delete(keyOf(e)));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    click.x = ((e.clientX - r.left) / r.width) * canvas.width;
    click.y = ((e.clientY - r.top) / r.height) * canvas.height;
    click.fresh = true;
    queue.jump++;
  });

  return {
    keys,
    queue,
    click,
    down(code) {
      return keys.has(code);
    },
    takeJump() {
      const n = queue.jump;
      queue.jump = 0;
      return n > 0;
    },
    takeDash() {
      const n = queue.dash;
      queue.dash = 0;
      return n > 0;
    },
    takeClick() {
      const c = { x: click.x, y: click.y, fresh: click.fresh };
      click.fresh = false;
      return c;
    },
    anyKey() {
      return keys.size > 0 || queue.jump > 0 || click.fresh;
    },
  };
}
