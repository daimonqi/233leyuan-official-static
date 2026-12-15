import { waitForMotionReady } from './motion-ready.js';

// A one-shot odometer. Commas and the plus sign never move or change width.
export function setupLandingCount(landing) {
  const count = landing?.querySelector('.landing-community-count strong');
  if (!count) return () => {};
  const value = count.textContent.trim();
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (width < 834px)');
  const controller = new AbortController();
  const { signal } = controller;
  const animations = new Set();
  let visible = false;
  let ready = false;
  let played = false;
  let settled = false;
  let observer;

  function finish() {
    settled = true;
    animations.forEach(animation => { animation.onfinish = null; animation.cancel(); });
    animations.clear();
    count.textContent = value;
    count.classList.remove('landing-number-rolling');
    count.removeAttribute('aria-label');
    observer?.disconnect();
  }
  function start() {
    if (!ready || !visible || played || settled || document.hidden || signal.aborted) return;
    played = true;
    if (reduced.matches || typeof count.animate !== 'function') { finish(); return; }
    count.classList.add('landing-number-rolling');
    count.setAttribute('aria-label', value);
    const rowHeight = parseFloat(getComputedStyle(count).lineHeight) || 24;
    count.style.setProperty('--number-row-height', `${rowHeight}px`);
    const visual = document.createElement('span');
    visual.className = 'landing-number-reels';
    visual.setAttribute('aria-hidden', 'true');
    let digitIndex = 0;
    const reels = [];
    for (const character of value) {
      const slot = document.createElement('span');
      if (!/\d/.test(character)) {
        slot.textContent = character;
      } else {
        slot.className = 'landing-number-digit';
        const reel = document.createElement('span');
        reel.className = 'landing-number-reel';
        const last = 10 + (Number(character) || 10);
        for (let step = 0; step <= last; step++) {
          const digit = document.createElement('span');
          digit.textContent = String(step % 10);
          reel.append(digit);
        }
        slot.append(reel);
        reels.push({ reel, last, index: digitIndex++ });
      }
      visual.append(slot);
    }
    count.replaceChildren(visual);
    for (const { reel, last, index } of reels) {
      const animation = reel.animate([
        { transform: 'translateY(0)' },
        { transform: `translateY(-${last * rowHeight}px)` }
      ], { duration: 1000, delay: index * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
      animations.add(animation);
      animation.onfinish = () => {
        reel.style.transform = `translateY(-${last * rowHeight}px)`;
        animations.delete(animation);
        animation.cancel();
        if (!animations.size) finish();
      };
    }
  }
  function syncPlayback() {
    if (document.hidden || !visible) animations.forEach(animation => animation.pause());
    else { animations.forEach(animation => animation.play()); start(); }
  }
  observer = new IntersectionObserver(entries => {
    visible = entries[0]?.isIntersecting ?? false;
    syncPlayback();
  }, { threshold: .5 });
  observer.observe(count);
  document.addEventListener('visibilitychange', syncPlayback, { signal });
  reduced.addEventListener('change', () => { if (reduced.matches) finish(); }, { signal });
  waitForMotionReady({ signal }).then(value => {
    if (!value || signal.aborted) return;
    ready = true;
    start();
  });
  return () => { controller.abort(); finish(); };
}

