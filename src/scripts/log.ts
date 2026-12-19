import { reduce } from './motion';
import { ROUTES, PERIODS, monthName, type Branch } from '../data/log';

/* Vertical git log, newest first. Rows are rendered by Astro; this draws the branches
   beside them, plays the intro from top to bottom and follows the pointer. */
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
  let Y: number[] = [], dots: SVGElement[] = [], paths: SVGPathElement[] = [], intro = !reduce, active = -1;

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
    Y = lis.map((li) => { const t = li.querySelector<HTMLElement>('.entry-title')!; return t.offsetTop + t.offsetHeight / 2; });
    svg.setAttribute('width', '110'); svg.setAttribute('height', String(root.offsetHeight));
    svg.innerHTML = '';
    paths = (Object.keys(ROUTES) as Branch[]).map((b) => svgEl('path', { class: `br ${b}`, d: routeD(ROUTES[b]) }, svg) as SVGPathElement);
    dots = lis.map((li, i) => svgEl('circle', { class: `dot ${li.dataset.b}${i === active ? ' on' : ''}`, cx: LX[li.dataset.b as Branch], cy: Y[i], r: 7 }, svg));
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
    if (intro) return;
    const y = Math.max(Y[0], Math.min(Y[Y.length - 1], e.clientY - root.getBoundingClientRect().top));
    let best = 0;
    Y.forEach((v, i) => { if (Math.abs(v - y) < Math.abs(Y[best] - y)) best = i; });
    bar.classList.add('on');
    setRow(best, y);
  });
  root.addEventListener('pointerleave', () => bar.classList.remove('on'));

  function run() {
    layout();
    if (!intro) { setRow(0); return; }
    lis.forEach((li) => li.classList.add('pre'));
    dots.forEach((d) => (d.style.opacity = '0'));
    // Branches start at their oldest point (bottom), so a negative offset reveals them from the top down.
    const lens = paths.map((p) => p.getTotalLength()), boxes = paths.map((p) => p.getBBox());
    paths.forEach((p, i) => { p.style.strokeDasharray = `${lens[i]} ${lens[i]}`; p.style.strokeDashoffset = String(-lens[i]); });
    const top = Y[0], bottom = Y[Y.length - 1], t0 = performance.now(), dur = 1900;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 2), yNow = top + (bottom - top) * e;
      paths.forEach((p, i) => {
        const b = boxes[i], f = Math.max(0, Math.min(1, (yNow - b.y) / Math.max(1, b.height)));
        p.style.strokeDashoffset = String(-lens[i] * (1 - f));
      });
      Y.forEach((v, i) => { if (v <= yNow + 1) { lis[i].classList.remove('pre'); dots[i].style.opacity = '1'; } });
      if (k < 1) requestAnimationFrame(step);
      else { intro = false; layout(); setRow(0); }
    };
    requestAnimationFrame(step);
  }

  document.fonts.ready.then(run);
  new ResizeObserver(() => { if (!intro && Y.length) layout(); }).observe(root.querySelector('ol')!);
}
