import { setupElementScrollbar } from './element-scrollbar.js';

const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = value => value.normalize('NFKC').toLocaleLowerCase().replace(/\s/g, '');
const HISTORY_KEY = 'leyuan-search-history';

export function setupSearchUI({ search, searchBox, catalog, openGame, signal, live }) {
  if (!search || !searchBox || signal?.aborted) return { close() {}, destroy() {} };
  const controller = new AbortController();
  const on = (node, event, handler, options = {}) => node.addEventListener(event, handler, { ...options, signal: controller.signal });
  let destroyed = false;
  const panel = document.createElement('dialog');
  panel.className = 'leyuan-search-panel';
  panel.id = 'leyuan-search-panel';
  panel.setAttribute('aria-label', '搜索游戏');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('tabindex', '-1');
  panel.setAttribute('autofocus', '');
  panel.innerHTML = '<div class="leyuan-search-body"></div>';
  document.body.append(panel);
  const content = panel.querySelector('.leyuan-search-body');
  content.id = 'leyuan-search-results-scroll';
  const scrollbar = setupElementScrollbar({ scroller: content, host: panel, signal: controller.signal });
  const submit = searchBox.querySelector('.search-submit');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let origin = null, pendingOpen = false, scrollFrame = 0, composing = false, waitingForComposition = false;
  let revealAnimations = [];
  let results = [], active = -1, tab = '热玩', suppress = false, suggestionPage = 0;
  const defaultSuggestions = ['我的世界','植物大战僵尸融合版','恐怖游戏','双人','火柴人','迷你世界','高校樱花物语','萤火突击兑换码查询器'];
  let history = [];
  try { const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); if (Array.isArray(stored)) history = stored.filter(v => typeof v === 'string').slice(0, 8); } catch {}
  search.setAttribute('aria-haspopup', 'dialog');
  search.setAttribute('aria-controls', panel.id);
  search.setAttribute('aria-expanded', 'false');
  const isDocked = () => document.body.classList.contains('header-search-docked');
  function syncInputState() {
    const hasValue = Boolean(search.value.trim());
    searchBox.classList.toggle('has-search-value', hasValue);
    if (submit) submit.disabled = !hasValue;
  }
  syncInputState();
  function saveHistory(value) {
    if (value.trim()) history = [value.trim(), ...history.filter(v => v !== value.trim())].slice(0, 8);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch {}
  }
  function stopReveal() {
    revealAnimations.forEach(animation => { animation.onfinish = null; animation.cancel(); });
    revealAnimations = [];
    panel.classList.remove('is-revealing');
  }
  function close(restoreFocus = false) {
    if (!panel.open && !pendingOpen && !origin) return;
    suppress = true;
    cancelAnimationFrame(scrollFrame); scrollFrame = 0;
    pendingOpen = false; waitingForComposition = false;
    stopReveal();
    if (panel.open) panel.close();
    if (origin) {
      search.setAttribute('data-search-relocating', '');
      if (searchBox.parentNode === panel) origin.parent.insertBefore(searchBox, origin.next?.parentNode === origin.parent ? origin.next : null);
      search.removeAttribute('data-search-relocating');
      origin.parent.classList.remove('is-search-opening');
      origin = null;
      search.removeAttribute('data-search-floating');
      panel.classList.remove('is-centered');
      window.dispatchEvent(new Event('search-floating-change'));
    }
    search.setAttribute('aria-expanded', 'false');
    searchBox.classList.remove('is-search-expanded');
    scrollbar.update();
    if (panel.classList.contains('is-mobile-page')) {
      panel.classList.remove('is-mobile-page');
      window.dispatchEvent(new Event('mobile-search-closed'));
    }
    if (restoreFocus) search.focus({ preventScroll: true });
    queueMicrotask(() => { suppress = false; });
  }
  function centerGeometry() {
    const width = Math.min(640, innerWidth - 32);
    const height = Math.min(840, innerHeight - 48);
    return { left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height };
  }
  function position() {
    if (!panel.open) return;
    if (panel.classList.contains('is-centered')) {
      const rect = centerGeometry();
      panel.style.setProperty('--search-left', `${rect.left}px`);
      panel.style.setProperty('--search-top', `${rect.top}px`);
      panel.style.setProperty('--search-width', `${rect.width}px`);
      panel.style.setProperty('--search-panel-height', `${rect.height}px`);
      panel.style.setProperty('--search-height', `${rect.height}px`);
      scrollbar.update();
      return;
    }
    const docked = isDocked();
    panel.classList.toggle('is-docked', docked);
    const rect = searchBox.getBoundingClientRect();
    const top = docked ? Math.max(rect.bottom + 6, document.querySelector('.site-header').getBoundingClientRect().bottom) : rect.bottom + 6;
    panel.style.setProperty('--search-left', `${rect.left}px`);
    panel.style.setProperty('--search-top', `${top}px`);
    panel.style.setProperty('--search-width', `${rect.width}px`);
    panel.style.setProperty('--search-height', `${Math.max(0, innerHeight - top - 12)}px`);
    scrollbar.update();
  }
  function reveal(from) {
    if (panel.classList.contains('is-mobile-page') || reducedMotion.matches || typeof panel.animate !== 'function') return;
    const target = panel.getBoundingClientRect();
    const centered = panel.classList.contains('is-centered');
    const finalStyle = getComputedStyle(panel);
    panel.classList.add('is-revealing');
    const shell = panel.animate([
      centered ? { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, padding: '0px', borderWidth: '0px', borderRadius: '12px', boxShadow: 'none' }
        : { height: '26px', opacity: 0, boxShadow: 'none' },
      { left: `${target.left}px`, top: `${target.top}px`, width: `${target.width}px`, height: `${target.height}px`, padding: finalStyle.padding, borderWidth: finalStyle.borderWidth, borderRadius: finalStyle.borderRadius, boxShadow: finalStyle.boxShadow, opacity: 1 }
    ], { duration: centered ? 360 : 240, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
    const body = content.animate([
      { opacity: 0, transform: 'translateY(-8px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 240, delay: centered ? 80 : 20, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
    revealAnimations = [shell, body];
    shell.onfinish = () => { stopReveal(); scrollbar.update(); };
  }
  function showCentered() {
    if (!pendingOpen || destroyed) return;
    if (composing) { waitingForComposition = true; return; }
    const from = searchBox.getBoundingClientRect();
    pendingOpen = false; waitingForComposition = false;
    panel.classList.add('is-centered');
    panel.classList.remove('is-docked');
    search.setAttribute('data-search-relocating', '');
    const selection = [search.selectionStart, search.selectionEnd, search.selectionDirection];
    panel.insertBefore(searchBox, content);
    panel.show();
    search.focus({ preventScroll: true });
    if (selection[0] !== null) search.setSelectionRange(...selection);
    search.removeAttribute('data-search-relocating');
    search.setAttribute('aria-expanded', 'true');
    position(); reveal(from);
    if (panel.classList.contains('is-mobile-page')) window.dispatchEvent(new Event('mobile-search-opened'));
  }
  function scrollToCentered(source) {
    pendingOpen = true;
    origin = { parent: source, next: searchBox.nextSibling };
    source.classList.add('is-search-opening');
    search.setAttribute('data-search-floating', '');
    window.dispatchEvent(new Event('search-floating-change'));
    const start = window.scrollY;
    const documentHeight = (document.scrollingElement || document.documentElement).scrollHeight;
    const target = Math.max(0, Math.min(documentHeight - innerHeight, start + searchBox.getBoundingClientRect().top - centerGeometry().top - 21));
    const distance = target - start;
    if (reducedMotion.matches || Math.abs(distance) < 2) {
      window.scrollTo({ top: target, behavior: 'instant' });
      showCentered(); return;
    }
    let started;
    const duration = Math.min(460, Math.max(300, Math.abs(distance) * .7));
    const tick = now => {
      scrollFrame = 0;
      if (!pendingOpen || destroyed) return;
      started ??= now;
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - progress) ** 3;
      window.scrollTo({ top: start + distance * eased, behavior: 'instant' });
      if (progress < 1) scrollFrame = requestAnimationFrame(tick);
      else showCentered();
    };
    scrollFrame = requestAnimationFrame(tick);
  }
  function render() {
    syncInputState();
    const query = search.value.trim();
    const games = [...catalog.values()];
    results = tab === '热玩' ? games.filter(game => !query || normalize(game.title).includes(normalize(query))).slice(0, 24) : [];
    active = -1;
    const chips = values => values.map(value => `<button type="button" class="leyuan-search-chip" data-query="${escapeHTML(value)}">${escapeHTML(value)}</button>`).join('');
    const suggestions = suggestionPage === 0 ? defaultSuggestions : games.slice((suggestionPage - 1) * 8, suggestionPage * 8).map(game => game.title);
    content.innerHTML = `${!query ? `<section class="leyuan-search-section"><div class="leyuan-search-heading"><h2>历史记录</h2><button type="button" data-clear-history aria-label="清空搜索历史"><img src="./assets/search-ui/delete.svg" alt="">清除记录</button></div><div class="leyuan-search-chips">${history.length ? chips(history) : '<p class="leyuan-search-muted">暂无搜索历史</p>'}</div></section><section class="leyuan-search-section"><div class="leyuan-search-heading"><h2>猜你想搜</h2><button type="button" data-refresh-suggestions><img src="./assets/search-ui/refresh.svg" alt="">换一换</button></div><div class="leyuan-search-suggestions">${suggestions.map((value,index)=>`<button type="button" class="leyuan-search-suggestion${index===1?' is-highlight':''}" data-query="${escapeHTML(value)}"><span>${escapeHTML(value)}</span>${index===0?'<b aria-label="热门">热</b>':''}</button>`).join('')}</div></section>` : ''}<section class="leyuan-search-section leyuan-search-hot">${query ? `<div class="leyuan-search-heading"><h2>搜索结果</h2><span class="leyuan-search-muted">${tab==='热玩'?`${results.length} 款游戏`:''}</span></div>` : ''}<div class="leyuan-search-tabs" role="tablist" aria-label="搜索类型">${['热玩','社区','造物岛'].map(label => `<button type="button" role="tab" aria-selected="${tab === label}" data-search-tab="${label}">${label==='热玩'?'233热玩':label}</button>`).join('')}</div><div class="leyuan-search-results" role="tabpanel" aria-label="${tab}">${results.length ? results.map((game, index) => `<button type="button" class="leyuan-search-game" data-game="${index}"><span class="leyuan-search-rank${index<3?' is-top':''}" aria-hidden="true">${index+1}</span><img src="${escapeHTML(game.image)}" alt="" loading="lazy"><span class="leyuan-search-game-copy"><strong>${escapeHTML(game.title)}</strong><small>${escapeHTML(game.description || game.section || '精选游戏')}</small></span></button>`).join('') : `<p class="leyuan-search-empty">${tab === '热玩' ? '没有找到相关游戏，试试其他名称' : `${tab}内容请前往233乐园App查看`}</p>`}</div></section>`;
    live.textContent = query ? `找到 ${results.length} 款游戏` : '';
    scrollbar.update();
  }
  function open() {
    if (destroyed || suppress || search.hasAttribute('data-search-relocating')) return;
    if (panel.open || pendingOpen) return;
    const docked = isDocked();
    tab = '热玩'; render();
    if (matchMedia('(width < 834px)').matches) {
      pendingOpen = true;
      origin = { parent: searchBox.parentElement, next: searchBox.nextSibling };
      search.setAttribute('data-search-floating', '');
      window.dispatchEvent(new Event('search-floating-change'));
      panel.classList.add('is-mobile-page');
      showCentered();
      return;
    }
    const source = searchBox.closest('.landing-search-actions');
    if (!docked && source) { scrollToCentered(source); return; }
    searchBox.classList.add('is-search-expanded');
    panel.classList.toggle('is-docked', docked);
    panel.show();
    search.focus({ preventScroll: true });
    search.setAttribute('aria-expanded', 'true'); position(); reveal();
  }
  function selectGame(index) { const game = results[index]; if (!game) return; saveHistory(search.value.trim() || game.title); close(); openGame(game, search); }
  function submitQuery() {
    const query = search.value.trim();
    if (!query) return;
    saveHistory(query);
    tab = '热玩';
    open(); render();
    content.scrollTop = 0;
    search.focus({ preventScroll: true });
  }
  function keydown(event) {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault(); close(true);
      if (!search.value.trim()) search.blur();
      return;
    }
    if (event.key === 'Enter' && event.target === search) {
      event.preventDefault();
      if (panel.open && active >= 0) selectGame(active);
      else if (search.value.trim()) submitQuery();
      else open();
      return;
    }
    if (!panel.open) { if (event.key === 'Enter' || event.key === 'ArrowDown') { event.preventDefault(); open(); } return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); if (!results.length) return;
      active = active < 0 ? (event.key === 'ArrowDown' ? 0 : results.length - 1) : (active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      const buttons = [...content.querySelectorAll('[data-game]')];
      buttons.forEach((button, index) => button.classList.toggle('is-active', index === active));
      buttons[active]?.scrollIntoView({ block: 'nearest' });
      live.textContent = results[active].title;
    }
  }
  on(window, 'mobile-search-close', () => close());
  on(search, 'focus', open);
  on(search, 'click', open);
  on(searchBox, 'click', event => { if (event.target !== search && !event.target.closest('.search-submit')) { event.preventDefault(); open(); } });
  if (submit) on(submit, 'click', event => { event.preventDefault(); event.stopPropagation(); submitQuery(); });
  on(search, 'input', () => { open(); render(); });
  on(search, 'compositionstart', () => { composing = true; });
  on(search, 'compositionend', () => { composing = false; if (waitingForComposition) showCentered(); });
  on(search, 'keydown', keydown); on(panel, 'keydown', event => { if (event.target !== search) keydown(event); });
  on(panel, 'cancel', event => { event.preventDefault(); close(true); });
  on(panel, 'click', event => { if (event.target === panel) { const r = panel.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close(true); } });
  on(content, 'click', event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.hasAttribute('data-game')) selectGame(Number(button.dataset.game));
    else if (button.hasAttribute('data-query')) { search.value = button.dataset.query; tab = '热玩'; render(); search.focus({ preventScroll: true }); }
    else if (button.hasAttribute('data-clear-history')) { history = []; saveHistory(''); render(); content.querySelector('[data-clear-history]')?.focus({ preventScroll: true }); }
    else if (button.hasAttribute('data-refresh-suggestions')) { suggestionPage = (suggestionPage + 1) % (Math.max(1, Math.ceil(catalog.size / 8)) + 1); render(); content.querySelector('[data-refresh-suggestions]')?.focus({ preventScroll: true }); }
    else if (button.hasAttribute('data-search-tab')) { tab = button.dataset.searchTab; render(); content.querySelector(`[data-search-tab="${tab}"]`).focus({ preventScroll: true }); }
  });
  on(document, 'pointerdown', event => { if ((panel.open || pendingOpen) && !panel.contains(event.target) && !searchBox.contains(event.target)) close(); });
  on(document, 'focusin', event => { if ((panel.open || pendingOpen) && !panel.contains(event.target) && !searchBox.contains(event.target) && !search.hasAttribute('data-search-relocating')) close(); });
  on(window, 'wheel', () => { if (pendingOpen) close(); }, { passive: true });
  on(window, 'touchstart', () => { if (pendingOpen) close(); }, { passive: true });
  on(window, 'resize', () => { if (pendingOpen) close(); stopReveal(); position(); });
  on(document, 'visibilitychange', () => { if (document.hidden && pendingOpen) close(); });
  on(window, 'search-layout-change', position); on(window, 'scroll', position, { passive: true });
  const observer = new ResizeObserver(position); observer.observe(searchBox);
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    close();
    controller.abort();
    observer.disconnect();
    panel.remove();
    signal?.removeEventListener('abort', destroy);
  }
  signal?.addEventListener('abort', destroy, { once: true });
  return { close, destroy };
}
