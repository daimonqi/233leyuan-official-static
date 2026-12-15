import { waitForMotionReady } from './motion-ready.js';

let previousCleanup;
const EXTRA_GROUPS = [
 ['.rank-line','.rank-row','.rank-picture','.rank-row-copy'],
 ['.u-popular-grid','.u-popular-card','.u-popular-cover','.u-popular-copy'],
 ['.l-creator-follow-grid','.l-leaderboard-card','.l-leaderboard-works','.l-leaderboard-identity,.l-leaderboard-statistics'],
 ['.c-workshop-track','.c-resource-card','.c-resource-art','.c-resource-caption'],
 ['.daily-strip','.daily-item','.daily-media','.daily-info,time'],
 ['.post-track',':scope > a',null,null],
 ['.hn-grid','.hn-card,.hn-feed',null,'h3,p,time,ul,.hn-more'],
 ['.rank-choices','.rank-choice','button',':scope > a'],
 ['#rank-panel','.rank-feature,.rank-scroll > a','.rank-picture','.rank-score,h3,p,.rank-info'],
];
const GRID_SELECTOR = '.u-discovery-grid,.l-themed-section .l-game-grid,.recommendation>.u-hero,' + EXTRA_GROUPS.map(group=>group[0]).join(',');
const DURATION = 650;
const expoOut = value => value >= 1 ? 1 : value <= 0 ? 0 : 1 - 2 ** (-10 * value);

// Reveal each row from the list's center outwards. Each whole card leaving the viewport resets its
// clock; returning while it is still visible never reverses the entrance.
export function setupGameGridMotion(root = document.querySelector('#main')) {
  previousCleanup?.();
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (width < 834px)');
  if (!root || reduced.matches || !window.IntersectionObserver ||
      !CSS.supports('translate', '1px 0') || !CSS.supports('clip-path', 'inset(15%)')) return () => {};

  const controller = new AbortController();
  const { signal } = controller;
  const records = new Map();
  const grids = [...root.querySelectorAll(GRID_SELECTOR)];
  let ready = false;
  let paused = false;
  let disposed = false;
  let frame = 0;
  let lastTime = 0;
  let resumeGate;

  function paint(record) {
    const elapsed = Math.max(0, record.elapsed - record.delay);
    const mask = expoOut(Math.min(1, elapsed / 500));
    const movement = expoOut(Math.min(1, elapsed / DURATION));
    const copy = expoOut(Math.max(0, Math.min(1, (elapsed - 60) / 350)));
    const style = record.card.style;
    style.setProperty('--gm-inset', `${5 * (1 - mask)}%`);
    style.setProperty('--gm-zoom', `${1 + .06 * (1 - mask)}`);
    style.setProperty('--gm-x', `${record.direction * record.distance * (1 - movement)}px`);
    style.setProperty('--gm-turn', `${record.turn * (1 - movement)}deg`);
    style.setProperty('--gm-copy-opacity', `${copy}`);
    style.setProperty('--gm-copy-y', `${6 * (1 - copy)}px`);
    record.card.classList.toggle('gm-revealing', elapsed < DURATION);
    record.card.classList.toggle('gm-active', record.visible && elapsed < DURATION);
  }

  function recordFor(card, hero = false, adapter = null) {
    let record = records.get(card);
    if (record) return record;
    const pictures = adapter ? (adapter[2] ? [...card.querySelectorAll(adapter[2])] : [card]) : hero
      ? [...card.children].filter(child => child.matches('.u-hero-cover,.u-hero-main-shade,.u-hero-small-shade,.i-preview-video'))
      : [card.querySelector('.u-discovery-cover,.l-game-picture')].filter(Boolean);
    if (!pictures.length) return null;
    const copy = adapter ? (adapter[3] ? [...card.children].filter(child => child.matches(adapter[3])) : []) : [...card.children].filter(child => child.matches(hero
      ? '.u-hero-main-content,.u-hero-small-content,.u-hero-tag'
      : 'h3,.u-author,.l-game-info'));
    record = { card, pictures, copy, elapsed:0, delay:0, visible:false, direction:0, distance:0, turn:0 };
    records.set(card, record);
    card.classList.add('gm-card');
    if (hero) card.classList.add('gm-hero-card');
    pictures.forEach(picture => picture.classList.add(picture === card ? 'gm-surface' : 'gm-picture'));
    if (adapter) card.classList.add('gm-adapted');
    if (card.matches('.c-resource-card')) { const caption=card.querySelector('.c-resource-caption'); copy.push(caption); }
    copy.forEach(child => child.classList.add('gm-copy'));
    observer.observe(card);
    if (card.contains(document.activeElement)) record.elapsed = DURATION;
    return record;
  }

  function position(record, direction, distance, turn, delay) {
    const complete = record.elapsed >= DURATION + record.delay;
    const playing = record.elapsed > record.delay;
    const elapsed = Math.max(0, record.elapsed - record.delay);
    Object.assign(record, { direction, distance, turn, delay });
    if (complete) record.elapsed = DURATION + delay;
    else if (playing) record.elapsed = elapsed + delay;
    paint(record);
  }

  function register() {
    for (const grid of grids) {
      const adapter = EXTRA_GROUPS.find(group => grid.matches(group[0]));
      if (adapter) {
        const bounds = grid.getBoundingClientRect();
        const center = (Math.max(0,bounds.left) + Math.min(innerWidth,bounds.right))/2;
        const cards = [...grid.querySelectorAll(adapter[1])];
        const offsets = cards.map(card=>{const box=card.getBoundingClientRect();return box.left+box.width/2-center;});
        const maximum = Math.max(1,...offsets.filter(v=>Math.abs(v)<innerWidth/2).map(Math.abs));
        cards.forEach((card,index)=>{
          const record=recordFor(card,false,adapter);
          const ratio=Math.min(1,Math.abs(offsets[index])/maximum);
          const direction=-Math.sign(offsets[index]);
          position(record,direction,direction?Math.max(12,24*ratio):0,-direction*.65*ratio,Math.round(ratio*2)*35);
        });
        continue;
      }
      if (grid.matches('.u-hero')) {
        const bounds = grid.getBoundingClientRect();
        const center = bounds.left + bounds.width / 2;
        const cards = [...grid.querySelectorAll('.u-hero-main,.u-hero-small')];
        const offsets = cards.map(card => {
          const rect = card.getBoundingClientRect();
          return rect.left + rect.width / 2 - center;
        });
        const maximum = Math.max(1, ...offsets.map(Math.abs));
        const levels = [...new Set(offsets.map(value => Math.round(Math.abs(value))))].sort((a,b) => a - b);
        cards.forEach((card, index) => {
          const record = recordFor(card, true);
          if (!record) return;
          const offset = offsets[index];
          const direction = -Math.sign(offset);
          const ratio = Math.abs(offset) / maximum;
          const delay = Math.min(70, levels.indexOf(Math.round(Math.abs(offset))) * 35);
          position(record, direction, direction ? Math.max(12, 24 * ratio) : 0, -direction * .65 * ratio, delay);
        });
        continue;
      }
      const cards = [...grid.children].filter(card => card.matches('.u-discovery-card,.l-game-card'));
      const columns = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length);
      cards.forEach((card, index) => {
        const record = recordFor(card);
        if (!record) return;
        const column = index % columns;
        const center = (columns - 1) / 2;
        const offset = column - center;
        const direction = -Math.sign(offset);
        const ratio = Math.abs(offset) / Math.max(1, center);
        // All left columns begin toward the list center and travel left;
        // all right columns mirror them. The central column stays centered.
        const distance = direction ? Math.min(24, Math.max(12, 24 * ratio)) : 0;
        const delay = Math.max(0, Math.abs(offset) - (columns % 2 ? 0 : .5)) * 35;
        position(record, direction, distance, -direction * .65 * ratio, delay);
      });
    }
    for (const [card, record] of records) {
      if (!root.contains(card)) { observer.unobserve(card); restore(record); records.delete(card); }
    }
    schedule();
  }

  // IntersectionObserver already clips against nested scrolling viewports.
  // A moving carousel should not force layout reads on every card on the page.
  function updateVisibility(entries) {
    if (disposed) return;
    for (const entry of entries) {
      const record = records.get(entry.target);
      if (!record) continue;
      const visible = entry.isIntersecting && entry.intersectionRatio > 0;
      if (visible === record.visible) continue;
      record.visible = visible;
      if (!visible) record.elapsed = 0;
      else if (record.card.contains(document.activeElement)) record.elapsed = DURATION + record.delay;
      paint(record);
    }
    schedule();
  }

  function tick(now) {
    frame = 0;
    if (disposed || !ready || paused || document.hidden) { lastTime = 0; return; }
    const delta = lastTime ? Math.min(64, now - lastTime) : 0;
    lastTime = now;
    let running = false;
    for (const record of records.values()) {
      const end = DURATION + record.delay;
      if (!record.visible) continue;
      if (record.elapsed < end) {
        record.elapsed = Math.min(end, record.elapsed + delta);
        paint(record);
      }
      running ||= record.elapsed < end;
    }
    if (running) frame = requestAnimationFrame(tick);
    else lastTime = 0;
  }

  function schedule() {
    if (ready && !disposed && !paused && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }


  function revealFocused(event) {
    const card = event.target instanceof Element ? event.target.closest('.gm-card') : null;
    const record = records.get(card);
    if (!record) return;
    record.elapsed = DURATION + record.delay;
    paint(record);
  }

  function visibilityChanged() {
    resumeGate?.abort();
    if (document.hidden) {
      paused = true;
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    } else if (ready) {
      resumeGate = new AbortController();
      waitForMotionReady({ signal:resumeGate.signal }).then(painted => {
        if (painted && !disposed) { paused = false; schedule(); }
      });
    }
  }

  function restore(record) {
    record.card.classList.remove('gm-card', 'gm-hero-card', 'gm-revealing', 'gm-active', 'gm-adapted');
    record.pictures.forEach(picture => picture.classList.remove('gm-picture','gm-surface'));
    record.copy.forEach(child => child.classList.remove('gm-copy'));
    ['inset', 'zoom', 'x', 'turn', 'copy-opacity', 'copy-y'].forEach(key => record.card.style.removeProperty(`--gm-${key}`));
  }

  const observer = new IntersectionObserver(updateVisibility, { threshold:[0, 0.00001] });
  const mutations = new MutationObserver(register);
  const resize = window.ResizeObserver ? new ResizeObserver(register) : null;
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    controller.abort();
    resumeGate?.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    mutations.disconnect();
    resize?.disconnect();
    records.forEach(restore);
    records.clear();
    if (previousCleanup === cleanup) previousCleanup = undefined;
  };
  previousCleanup = cleanup;

  window.addEventListener('resize', () => { if (ready) register(); }, { passive:true, signal });
  document.addEventListener('visibilitychange', visibilityChanged, { signal });
  root.addEventListener('focusin', revealFocused, { signal });
  root.addEventListener('pointerdown', revealFocused, { signal });
  reduced.addEventListener('change', event => { if (event.matches) cleanup(); }, { signal });
  waitForMotionReady({ signal }).then(painted => {
    if (!painted || disposed) return;
    try {
      ready = true;
      paused = false;
      register();
      grids.forEach(grid => {
        mutations.observe(grid, { childList:true, subtree:true, attributes:true, attributeFilter:['hidden','data-offset'] });
        resize?.observe(grid);
      });
    } catch { cleanup(); }
  });
  return cleanup;
}

