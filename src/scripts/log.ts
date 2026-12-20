import { reduce } from './motion';
import { ROUTES, PERIODS, monthName, type Branch } from '../data/log';

/* Vertical git log, newest first. Rows are rendered by Astro; this draws the branches
   beside them, builds the log as it scrolls past the middle of the screen and follows
   the pointer. Without JavaScript the rows are all there; with reduced motion the whole
   log is drawn at once. */
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (name: string, attrs: Record<string, string | number>, parent: Element) => {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent.appendChild(e);
  return e;
};

export function gitLog(root: HTMLElement, travel: HTMLElement | null) {
  const svg = root.querySelector('svg')!, bar = root.querySelector<HTMLElement>('.vscrub')!;
  const lis = [...root.querySelectorAll<HTMLLIElement>('li[data-m]')];
  const ms = lis.map((li) => Number(li.dataset.m));
  const LX: Record<Branch, number> = { lv: 22, dj: 50, tf: 50, py: 78 };
  let Y: number[] = [], dots: SVGElement[] = [], paths: SVGPathElement[] = [], active = -1;
  // How far down (px from the top of the log) the log is drawn. It only ever grows, so scrolling back up keeps it.
  let drawn = reduce ? Infinity : -1, target = -1, ticking = false, pointerIn = false, clip: SVGElement | null = null;

  const monthToY = (m: number) => {
    if (m >= ms[0]) return Y[0];
    for (let i = 0; i < ms.length - 1; i++) {
      if (m <= ms[i] && m >= ms[i + 1]) return ms[i] === ms[i + 1] ? Y[i] : Y[i] + (ms[i] - m) / (ms[i] - ms[i + 1]) * (Y[i + 1] - Y[i]);
    }
    return Y[Y.length - 1];
  };
  const routeD = (route: [string, number, Branch][]) => {
    let d = '', prev: number[] = [];
    for (const [op, m, lane] of route) {
      const p = [LX[lane], monthToY(m)];
      if (op === 'M') d += `M${p[0]},${p[1]}`;
      else if (op === 'L') d += ` L${p[0]},${p[1]}`;
      else { const my = (prev[1] + p[1]) / 2; d += ` C${prev[0]},${my} ${p[0]},${my} ${p[0]},${p[1]}`; }
      prev = p;
    }
    return d;
  };

  function layout() {
    // Title centre measured from its own row: a hidden row is shifted with a transform, and the
    // difference between the two rects cancels that shift out. li.offsetTop ignores transforms.
    Y = lis.map((li) => {
      const t = li.querySelector<HTMLElement>('.entry-title')!.getBoundingClientRect(), r = li.getBoundingClientRect();
      return li.offsetTop + (t.top - r.top) + t.height / 2;
    });
    svg.setAttribute('width', '110'); svg.setAttribute('height', String(root.offsetHeight));
    svg.innerHTML = '';
    // Branches sit in a group clipped to the drawn height, so they grow exactly as far as the log is drawn.
    clip = svgEl('rect', { x: -40, y: -40, width: 200, height: 0 }, svgEl('clipPath', { id: 'log-clip' }, svgEl('defs', {}, svg)));
    const g = svgEl('g', { 'clip-path': 'url(#log-clip)' }, svg);
    paths = (Object.keys(ROUTES) as Branch[]).map((b) => svgEl('path', { class: `br ${b}`, d: routeD(ROUTES[b]) }, g) as SVGPathElement);
    dots = lis.map((li, i) => svgEl('circle', { class: `dot ${li.dataset.b}${i === active ? ' on' : ''}`, cx: LX[li.dataset.b as Branch], cy: Y[i], r: 7 }, svg));
    paint();
  }

  // Show every row, dot and piece of branch above `drawn`.
  function paint() {
    const done = drawn >= Y[Y.length - 1];
    clip?.setAttribute('height', String(done ? root.offsetHeight + 80 : Math.max(0, drawn + 40)));
    Y.forEach((v, i) => { const shown = v <= drawn + 1; lis[i].classList.toggle('pre', !shown); dots[i]?.classList.toggle('pre', !shown); });
  }

  // The newest row that is drawn, so the pointer can't pick a row that isn't there yet.
  const lastShown = () => { let n = 0; Y.forEach((v, i) => { if (v <= drawn + 1) n = i; }); return n; };

  // Aim for the middle of the screen, then ease towards it a little at a time.
  function aim() {
    const mid = innerHeight * 0.55 - root.getBoundingClientRect().top;
    target = Math.max(target, mid);
    follow(mid);
    if (!ticking && drawn < Math.min(target, Y[Y.length - 1])) { ticking = true; requestAnimationFrame(step); }
  }
  // While the pointer is off the log, the row at the middle of the screen sets the "Right now" text.
  function follow(mid: number) {
    if (pointerIn || drawn < Y[0]) return;
    // At the top of the page this is the newest row; it moves down with the scroll until it reaches the middle.
    const ref = Math.min(mid, Y[0] + scrollY), last = lastShown();
    let best = 0;
    Y.forEach((v, i) => { if (i <= last && v <= ref) best = i; });
    setRow(best);
  }

  function step() {
    const goal = Math.min(target, Y[Y.length - 1]);
    drawn += Math.max(1.2, Math.min(9, (goal - drawn) * 0.05));
    if (drawn >= goal) drawn = goal;
    paint();
    if (active < 0 && drawn >= Y[0]) setRow(0);
    if (!pointerIn && active > -1) follow(innerHeight * 0.55 - root.getBoundingClientRect().top);
    ticking = drawn < goal;
    if (ticking) requestAnimationFrame(step);
  }

  function setRow(i: number, y = Y[i]) {
    bar.style.transform = `translateY(${y}px)`;
    if (i === active) return;
    if (active > -1) { lis[active].classList.remove('on'); dots[active]?.classList.remove('on'); }
    active = i; lis[i].classList.add('on'); dots[i]?.classList.add('on');
    if (!travel) return;
    const m = ms[i], phrase = PERIODS.find((p) => m >= p.from && m < p.to)!.phrase;
    travel.innerHTML = i === 0 ? `Right now I'm <b>${phrase}</b>.` : `In <b>${monthName(m)}</b> I was <b>${phrase}</b>.`;
  }

  root.addEventListener('pointermove', (e) => {
    const last = lastShown();
    if (drawn < Y[0]) return;
    const y = Math.max(Y[0], Math.min(Y[last], e.clientY - root.getBoundingClientRect().top));
    let best = 0;
    Y.forEach((v, i) => { if (i <= last && Math.abs(v - y) < Math.abs(Y[best] - y)) best = i; });
    pointerIn = true;
    bar.classList.add('on');
    setRow(best, y);
  });
  root.addEventListener('pointerleave', () => { pointerIn = false; bar.classList.remove('on'); });

  function run() {
    layout();
    if (reduce) {
      setRow(0);
      addEventListener('scroll', () => follow(innerHeight * 0.55 - root.getBoundingClientRect().top), { passive: true });
      return;
    }
    drawn = Y[0] - 40;
    // Always open with the three newest entries drawn, wherever the middle of the screen is.
    target = Y[Math.min(2, Y.length - 1)];
    paint();
    aim();
    addEventListener('scroll', aim, { passive: true });
    addEventListener('resize', aim, { passive: true });
  }

  document.fonts.ready.then(run);
  new ResizeObserver(() => { if (Y.length) layout(); }).observe(root.querySelector('ol')!);
}
