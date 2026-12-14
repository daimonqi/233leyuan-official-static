import { navHoverFrames } from './nav-hover-frames.js?v=1208paint';

// Seek the seven original timelines using real pointer and keyboard state.
export function setupNavigationHover(menu, signal) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cleanups = [];
  let stylesheet = document.querySelector('link[data-nav-hover-motion]');
  if (!stylesheet) {
    stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('./nav-hover-motion.css?v=1208paint', import.meta.url).href;
    stylesheet.dataset.navHoverMotion = '';
    document.head.append(stylesheet);
  }
  const stylesheetReady = stylesheet.sheet ? Promise.resolve() : new Promise((resolve, reject) => {
    stylesheet.addEventListener('load', resolve, { once: true });
    stylesheet.addEventListener('error', reject, { once: true });
  });
  for (const icon of navHoverFrames) {
    const item = menu.querySelector(`.nav-item[aria-label="${icon.label}"]`);
    const slot = item?.querySelector('.icon-slot');
    if (!slot) continue;
    const overlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    overlay.setAttribute('class', 'nav-hover-motion');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('fill', 'none');
    overlay.setAttribute('overflow', 'hidden');
    overlay.setAttribute('shape-rendering', 'geometricPrecision');
    const url = new URL('./assets/navigation/hover/' + icon.name + '-1208.svg', import.meta.url);
    const sheet = fetch(url, { signal }).then(async response => {
      if (!response.ok) throw new Error('Missing navigation sprite');
      const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
      if (svg.localName !== 'svg') throw new Error('Invalid navigation sprite');
      return svg;
    });
    const { hold, exit, timeline } = icon;
    let cell = -1;
    const end = exit + 233.34;
    slot.classList.add('has-nav-hover-motion'); slot.append(overlay);
    let hovered = false, focused = false, ready = false, disposed = false;
    let frame = 0, time = 200, phase = 'idle';
    const on = (node, type, listener) => node.addEventListener(type, listener, { signal });
    function paint(value) {
      time = value;
      // Use one atomic drawing operation per pose. No transparent gap between layers.
      let index = timeline.length - 1;
      while (index > 0 && timeline[index][0] > value) index--;
      const next = timeline[index][1];
      if (next === cell) return;
      overlay.setAttribute('viewBox', [(next % 8) * 160, Math.floor(next / 8) * 160, 160, 160].join(' '));
      cell = next;
      item.classList.toggle('is-hover-motion', cell !== 0);
    }
    function reset() {
      cancelAnimationFrame(frame); frame = 0;
      cell = -1;
      phase = 'idle'; time = 200;
      item.classList.remove('is-hover-motion');
    }
    function run(to, duration, nextPhase) {
      cancelAnimationFrame(frame);
      const from = time;
      let start;
      const step = now => {
        if (disposed || reduced.matches || item.getAttribute('aria-current') === 'page') { reset(); return; }
        start ??= now;
        const progress = Math.min(1, (now - start) / Math.max(1, duration));
        paint(from + (to - from) * progress);
        if (progress < 1) frame = requestAnimationFrame(step);
        else {
          frame = 0; phase = nextPhase;
          if (nextPhase === 'idle') reset();
          else if (nextPhase === 'hold') paint(hold);
        }
      };
      frame = requestAnimationFrame(step);
    }
    function enter() {
      if (!ready || disposed || reduced.matches || item.getAttribute('aria-current') === 'page') return;
      if (phase === 'enter' || phase === 'hold') return;
      if (phase === 'idle') {
        paint(200);
      }
      if (phase === 'exit' && time >= exit) {
        phase = 'enter'; run(exit, Math.max(1, (time - exit) / 233.34 * 200), 'hold');
      } else {
        phase = 'enter'; run(hold, Math.max(1, hold - time), 'hold');
      }
    }
    function leave() {
      if (phase === 'idle' || phase === 'exit') return;
      if (time >= exit) {
        // Re-entering during restoration must also leave from that live pose.
        phase = 'exit'; run(end, Math.max(1, (end - time) / 233.34 * 200), 'idle');
      } else if (phase === 'hold' || time >= hold) {
        paint(exit); phase = 'exit'; run(end, 200, 'idle');
      } else if (['wallet', 'notifications', 'search'].includes(icon.name) && time > 400) {
        // Finish the arc, bell swing or coin drop forward rather than reversing it.
        phase = 'exit'; run(hold, 200, 'idle');
      } else {
        // An interrupted entry returns from its live pose without jumping to
        // the full expansion at the start of the authored exit segment.
        phase = 'exit'; run(200, 200, 'idle');
      }
    }
    function sync() {
      if (reduced.matches || item.getAttribute('aria-current') === 'page') reset();
      else if (hovered || focused) enter();
      else leave();
    }
    on(item, 'pointerenter', event => { if (event.pointerType !== 'touch') { hovered = true; sync(); } });
    on(item, 'pointerleave', () => { hovered = false; sync(); });
    on(item, 'focus', () => { focused = item.matches(':focus-visible'); sync(); });
    on(item, 'blur', () => { focused = false; sync(); });
    on(reduced, 'change', sync);
    const selection = new MutationObserver(sync);
    selection.observe(item, { attributes: true, attributeFilter: ['aria-current'] });
    on(document, 'visibilitychange', () => { if (document.hidden) { hovered = false; focused = false; reset(); } });
    Promise.all([stylesheetReady, sheet]).then(([, svg]) => {
      if (disposed) return;
      overlay.replaceChildren(...Array.from(svg.children));
      paint(200);
      ready = true;
      sync();
    }).catch(() => {}); // Keep the original static asset if a pose cannot load.
    cleanups.push(() => { disposed = true; reset(); selection.disconnect(); overlay.remove(); slot.classList.remove('has-nav-hover-motion'); });
  }
  const cleanup = () => cleanups.splice(0).forEach(fn => fn());
  signal.addEventListener('abort', cleanup, { once: true });
  return cleanup;
}
