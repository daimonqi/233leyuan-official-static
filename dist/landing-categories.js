import { setupLandingGameTabs } from './landing-game-tabs.js';
const categories = [
  ['双人游戏', 'cabf4bd2-b440-467b-9190-9c56b7770cdc.svg'],
  ['恐怖', '58937233-0747-491c-aa89-e2beb1d1fdd5.svg'],
  ['跑酷', '3a252a50-9e1c-4812-8de5-27e3f61fbbf5.svg'],
  ['联机', 'e657332f-4b68-4ee0-9384-eef70e50f270.svg'],
  ['枪战', 'category-shooter.svg'],
  ['音游', '619e8531-e153-4fe9-99d3-94dd016c557a.svg'],
  ['多人', 'b262cdd1-c442-474f-8a4b-783ee82240f1.svg'],
  ['益智', '8c49d191-c3fa-471a-95b5-c16eebff57d5.svg'],
  ['冒险', 'd13fb18e-3d67-4874-aa4b-a3e052401d50.svg'],
  ['沙盒', '0baf5f70-7f92-4ced-9b0a-c6e90c7fc28c.svg'],
  ['动作', '27cc3860-109d-46f6-a4de-06d591d973a3.svg'],
  ['策略', '25a4e869-77b6-44ae-82a7-1724fefb576e.svg'],
  ['战争', '44bae0b3-480f-43b7-98af-74be0d591884.svg'],
  ['悬疑', '67c134f7-c6bb-42d1-8fd6-3bf1c4491db0.svg'],
];

const entries = [
  { title: '233创作', label: '创作', icon: 'category-tabs/creation.svg' },
  ...categories.map(([title, icon]) => ({ title, label: title, icon })),
];

function renderEntry({ title, label, icon }, index) {
  const creation = index === 0;
  const style = creation ? 'landing-category-create' : 'l-category';
  const wide = title === '双人游戏' ? ' l-category-double' : '';
  return `<button type="button" class="category-entry ${style}${wide}" data-category="${title}" aria-label="${title}" id="landing-category-tab-${index}" role="tab" aria-controls="popular-categories" aria-selected="${creation}" tabindex="${creation ? 0 : -1}">
    <span class="landing-category-icon${creation ? ' landing-category-icon-brand' : ''}" aria-hidden="true" style="--category-icon:url('./assets/${icon}')"></span><span>${label}</span>
  </button>`;
}

export function renderLandingCategories() {
  return '<div class="landing-categories landing-category-directory" aria-label="游戏分类" data-node-id="41754:10226"><button class="landing-category-step category-prev" type="button" aria-label="向左浏览分类"><img src="./assets/1d11bef7-5256-4683-92ef-06f38587039b.svg" alt="" width="16" height="16"></button><div class="landing-category-window"><div class="landing-category-track" role="tablist" aria-label="游戏分类">' + entries.map(renderEntry).join('') + '</div></div><button class="landing-category-step category-next" type="button" aria-label="向右浏览分类"><img src="./assets/1d11bef7-5256-4683-92ef-06f38587039b.svg" alt="" width="16" height="16"></button><a class="landing-category-more" href="https://www.233leyuan.com/find" target="_blank" rel="noopener" aria-label="查看全部分类，前往官网找游戏">查看全部</a></div>';
}

let previousCleanup;

export function setupLandingCategories() {
  previousCleanup?.();
  const directory = document.querySelector('.landing-category-directory');
  if (!directory) return () => {};
  const track = directory.querySelector('.landing-category-track');
  const windowElement = directory.querySelector('.landing-category-window');
  const step = directory.querySelector('.category-next');
  const prev = directory.querySelector('.category-prev');
  const controller = new AbortController();
  const { signal } = controller;
  const on = (node, type, listener, options = {}) => node?.addEventListener(type, listener, { ...options, signal });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  setupLandingGameTabs(track, signal);

  function syncStep() {
    const end = windowElement.scrollWidth - windowElement.clientWidth;
    const atEnd = end > 1 && windowElement.scrollLeft >= end - 1;
    directory.classList.toggle('at-category-end', atEnd);
    directory.classList.toggle('has-category-start', windowElement.scrollLeft > 1);
  }
  function scrollPage(direction) {
    const page = Math.max(104, Math.floor((windowElement.clientWidth - 74) / 104) * 104);
    windowElement.scrollBy({ left:direction * page, behavior:reducedMotion.matches ? 'instant' : 'smooth' });
  }
  on(step, 'click', () => scrollPage(1));
  on(prev, 'click', () => scrollPage(-1));

  function measure() {
    frame = 0;
    if (signal.aborted) return;
    const more = directory.querySelector('.landing-category-more');
    const gap = parseFloat(getComputedStyle(directory).columnGap) || 0;
    const overflowing = track.scrollWidth > directory.clientWidth - more.offsetWidth - gap + 1;
    directory.classList.toggle('has-category-overflow', overflowing);
    if (!overflowing) windowElement.scrollLeft = 0;
    syncStep();
  }

  const schedule = () => {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(measure);
  };

  const resizeObserver = new ResizeObserver(schedule);
  resizeObserver.observe(directory);
  resizeObserver.observe(track);
  resizeObserver.observe(windowElement);
  on(windowElement, 'scroll', syncStep, { passive: true });
  on(window, 'resize', schedule);
  document.fonts?.ready.then(schedule);
  measure();

  const cleanup = () => {
    controller.abort();
    if (frame) cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    if (previousCleanup === cleanup) previousCleanup = undefined;
  };
  previousCleanup = cleanup;
  return cleanup;
}
