/* The field of dots behind the title on every page but the home page, which has its own.
   One wave of light runs out from the title when the page opens, and dots near the mouse glow. */
{
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const GAP = 26, SPEED = 480, LIFE = 3000;
  let W = 0, H = 0, wave = null, mouse = null, frame = 0;
  cv.className = 'dots'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
  function draw(now) {
    frame = 0;
    if (wave && now - wave.t > LIFE) wave = null;
    g.clearRect(0, 0, W, H);
    for (let y = GAP / 2; y < H; y += GAP) for (let x = GAP / 2; x < W; x += GAP) {
      let k = 0, px = 0, py = 0;
      if (wave) {
        const age = Math.max(0, now - wave.t), dx = x - wave.x, dy = y - wave.y, d = Math.hypot(dx, dy) || 1, off = (d - age / 1000 * SPEED) / 84;
        if (Math.abs(off) < 3) { k = Math.exp(-off * off) * Math.sqrt(1 - age / LIFE); px = dx / d * k * 16; py = dy / d * k * 16; }
      }
      if (mouse) { const d = Math.hypot(x - mouse.x, y - mouse.y) / 120; if (d < 2.5) k += Math.exp(-d * d) * .5; }
      k = Math.min(1, k);
      g.fillStyle = 'rgba(' + Math.round(130 - 130 * k) + ',' + Math.round(145 + 84 * k) + ',' + Math.round(180 + 75 * k) + ',' + (.18 + .72 * k) + ')';
      const s = 1.5 + 3.5 * k;
      g.fillRect(x + px - s / 2, y + py - s / 2, s, s);
    }
    if (wave) ask();
  }
  new ResizeObserver(() => {
    const d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); ask();
  }).observe(cv);
  if (!calm.matches) {
    const h = document.querySelector('h1').getBoundingClientRect();
    wave = { x: h.left + h.width / 2, y: h.top + scrollY + h.height / 2, t: performance.now() + 250 };
    addEventListener('pointermove', e => {
      const y = e.clientY + scrollY, near = e.pointerType === 'mouse' && y < H + 200;
      if (near || mouse) { mouse = near ? { x: e.clientX, y } : null; ask(); }
    });
    document.documentElement.addEventListener('pointerleave', () => { mouse = null; ask(); });
  }
}
