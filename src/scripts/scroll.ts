import { reduce } from './motion';

/* Fast smooth scroll for links to a section on the same page. */
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
document.addEventListener('click', (e) => {
  const a = (e.target as Element | null)?.closest?.('a[href^="#"], a[href^="/#"]') as HTMLAnchorElement | null;
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const url = new URL(a.href);
  if (url.pathname !== location.pathname || !url.hash) return;
  const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  if (!target) return;
  e.preventDefault();
  const start = scrollY;
  const end = target.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
  history.pushState(null, '', url.hash);
  const focus = () => { if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); };
  if (reduce) { scrollTo(0, end); focus(); return; }
  const dur = Math.min(650, 300 + Math.abs(end - start) / 12), t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    scrollTo(0, start + (end - start) * ease(k));
    if (k < 1) requestAnimationFrame(step); else focus();
  };
  requestAnimationFrame(step);
});
