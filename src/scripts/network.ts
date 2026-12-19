import { reduce, mouse, cssVar } from './motion';

/* Background network from mockup D. The canvas is one screen tall and sticky, and its
   bitmap follows its real size, so the dots and lines never get stretched. */
interface Node { x: number; y: number; vx: number; vy: number; k: number }

export function network(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let W = 0, H = 0, dpr = 1, nodes: Node[] = [], cols: string[] = [], line = '', visible = true, raf = 0;
  const read = () => { cols = [cssVar('--net'), cssVar('--net-2'), cssVar('--net-3')]; line = cssVar('--net-line'); };
  const make = (): Node => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, k: Math.floor(Math.random() * 3) });

  function size() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const oldW = W, oldH = H;
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (oldW && oldH) nodes.forEach((p) => { p.x *= W / oldW; p.y *= H / oldH; });
    const want = Math.min(160, Math.round(W * H / 11000));
    while (nodes.length < want) nodes.push(make());
    nodes.length = want;
    if (reduce) draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const r = canvas.getBoundingClientRect(), mx = mouse.x - r.left, my = mouse.y - r.top;
    for (const p of nodes) {
      if (!reduce) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        if (Math.hypot(p.x - mx, p.y - my) < 170) { p.x += (p.x - mx) * .004; p.y += (p.y - my) * .004; }
      }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 95) { ctx.strokeStyle = `rgba(${line},${(1 - d / 95) * .18})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const dm = Math.hypot(a.x - mx, a.y - my);
      if (dm < 170) { ctx.strokeStyle = `rgba(${cols[a.k]},${(1 - dm / 170) * .55})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke(); }
      ctx.fillStyle = `rgba(${cols[a.k]},${dm < 170 ? .95 : .4})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, dm < 170 ? 2.4 : 1.6, 0, 7); ctx.fill();
    }
  }
  const loop = () => { draw(); raf = visible && !reduce ? requestAnimationFrame(loop) : 0; };

  read(); size();
  addEventListener('themechange', () => { read(); if (reduce) draw(); });
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf && !reduce) loop(); }).observe(canvas.parentElement!);
  if (reduce) draw(); else loop();
}
