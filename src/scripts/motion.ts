export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(pointer: fine)').matches;
export const mouse = { x: -999, y: -999 };
addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
export const cssVar = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
