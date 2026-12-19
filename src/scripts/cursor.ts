import { reduce, fine, mouse } from './motion';

/* Blob cursor from mockup G: follows with a little lag and stretches the way you move. */
if (fine && !reduce) {
  const b = document.createElement('div');
  b.className = 'blob'; b.setAttribute('aria-hidden', 'true');
  document.body.appendChild(b); document.body.classList.add('has-cursor');
  let x = 0, y = 0, started = false;
  addEventListener('pointermove', (e) => { if (!started) { x = e.clientX; y = e.clientY; started = true; } b.classList.add('on'); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => b.classList.remove('on'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target as Element | null;
    b.classList.toggle('big', !!t?.closest?.('a, button, [data-big-cursor]'));
  });
  const loop = () => {
    const dx = mouse.x - x, dy = mouse.y - y; x += dx * .2; y += dy * .2;
    const v = Math.min(Math.hypot(dx, dy) / 60, .6), a = Math.atan2(dy, dx) * 180 / Math.PI;
    b.style.transform = `translate(${x}px,${y}px) rotate(${a}deg) scale(${1 + v},${1 - v * .6})`;
    requestAnimationFrame(loop);
  };
  loop();
}
