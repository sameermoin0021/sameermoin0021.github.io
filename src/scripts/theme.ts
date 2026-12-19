import { reduce } from './motion';

/* Light and dark switch. The new theme grows out of the button in a circle. */
const root = document.documentElement;
const btns = [...document.querySelectorAll<HTMLButtonElement>('[data-set-theme]')];
const sync = () => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === root.dataset.theme)));
sync();
btns.forEach((b) => b.addEventListener('click', () => {
  const next = b.dataset.setTheme!;
  if (next === root.dataset.theme) return;
  const apply = () => {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
    sync();
    dispatchEvent(new Event('themechange'));
  };
  if (!document.startViewTransition || reduce) { apply(); return; }
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  });
}));
