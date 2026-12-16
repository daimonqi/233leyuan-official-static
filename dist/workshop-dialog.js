import { workshopCards } from './workshop-data.js';

const games = new Map(workshopCards.filter(card => card.id).map(card => [card.id, card]));

// The game player is modal; its native backdrop owns outside clicks and focus.
export function setupWorkshopDialog({ signal, beforeOpen, live }) {
  const controller = new AbortController();
  const on = (node, type, handler, options = {}) => node.addEventListener(type, handler, { ...options, signal: controller.signal });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = document.createElement('dialog');
  panel.className = 'workshop-game-dialog';
  panel.id = 'workshop-game-dialog';
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'workshop-game-title');
  panel.innerHTML = '<div class="workshop-game-stage"><img class="workshop-game-image" alt=""><div class="workshop-game-status" role="status"></div><div class="workshop-game-top"><button class="workshop-game-close" type="button" aria-label="关闭游戏"><svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M5.5 5.5l13 13m0-13-13 13"/></svg></button><button class="workshop-game-fullscreen" type="button" aria-label="全屏查看" aria-pressed="false"><svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path class="enter" d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/><path class="exit" d="M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4"/></svg></button><button class="workshop-game-refresh" type="button" aria-label="刷新游戏"><svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path stroke-linejoin="round" stroke-linecap="round" d="M4 11a8 8 0 0 1 15-3l1 1m0-5v5h-5m5 4a8 8 0 0 1-15 3l-1-1m0 5v-5h5"/></svg></button></div><div class="workshop-game-footer"><div class="workshop-game-copy"><h2 id="workshop-game-title"></h2><p class="workshop-game-tags"></p></div></div></div>';
  document.body.append(panel);
  const stage = panel.querySelector('.workshop-game-stage');
  const picture = panel.querySelector('.workshop-game-image');
  const closeButton = panel.querySelector('.workshop-game-close');
  const fullscreenButton = panel.querySelector('.workshop-game-fullscreen');
  let opener = null, animations = [], disposed = false, version = 0, closing = false;

  let frame, loadingTimer;
  function unloadGame() {
    clearTimeout(loadingTimer);
    frame?.remove();
    frame = null;
    stage.classList.remove('is-playing');
    panel.classList.remove('has-player');
  }
  function startGame(game) {
    const player = document.createElement('iframe');
    frame = player;
    player.className = 'workshop-game-player';
    player.title = game.title;
    player.allow = 'autoplay; fullscreen; gamepad';
    player.sandbox = 'allow-scripts allow-same-origin allow-pointer-lock allow-orientation-lock';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    const status = stage.querySelector('.workshop-game-status');
    status.textContent = '游戏加载中…';
    loadingTimer = setTimeout(() => {
      const link = document.createElement('a');
      link.href = game.playUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '在新窗口打开游戏';
      status.replaceChildren('加载较慢，', link);
    }, 15000);
    player.addEventListener('load', () => {
      if (frame !== player || closing || !panel.open) return;
      clearTimeout(loadingTimer);
      stage.classList.add('is-playing');
      panel.classList.add('has-player');
      if (document.activeElement === closeButton) player.focus({ preventScroll: true });
    }, { once: true });
    player.src = game.playUrl;
    picture.after(player);
  }

  function stopReveal() { animations.forEach(animation => animation.cancel()); animations = []; }
  function position() {
    const width = Math.min(1184, innerWidth - (innerWidth > 700 ? 120 : 32), (innerHeight - 48) * 1184 / 608);
    const height = width * 608 / 1184;
    panel.style.width = `${width}px`; panel.style.height = `${height}px`;
    panel.style.left = `${(innerWidth - width) / 2}px`;
    panel.style.top = `${(innerHeight - height) / 2}px`;
  }
  function changeState(open) {
    document.dispatchEvent(new CustomEvent('workshop-dialog-change', { detail: { open } }));
  }
  function close({ restoreFocus = true, immediate = false } = {}) {
    if (!panel.open) return;
    if (closing && !immediate) return;
    version++;
    stopReveal();
    if (document.fullscreenElement === stage) document.exitFullscreen().catch(() => {});
    const finish = () => {
      stopReveal(); closing = false; panel.classList.remove('is-closing'); panel.close(); unloadGame();
      opener?.setAttribute('aria-expanded', 'false');
      const target = opener; opener = null;
      // Do not let a visually equivalent loop copy pull its original into view.
      if (restoreFocus && target?.isConnected) target.focus({ preventScroll: true });
      changeState(false);
    };
    if (immediate || reduced.matches) { finish(); return; }
    closing = true; panel.classList.add('is-closing');
    const shrink = panel.animate([
      { transform:'none', opacity:1, filter:'blur(0)', borderRadius:'18px' },
      { opacity:1, filter:'blur(2px)', borderRadius:'40%', offset:.65 },
      { transform:'scale(.55,.3)', opacity:0, filter:'blur(8px)', borderRadius:'50%' },
    ], { duration:300, easing:'cubic-bezier(.36,0,.66,-.3)', fill:'both' });
    animations = [shrink];
    shrink.onfinish = finish;
  }
  function open(id, trigger) {
    const game = games.get(String(id));
    if (!game || disposed) return false;
    close({ restoreFocus: false, immediate: true });
    beforeOpen?.();
    opener = trigger;
    picture.src = `./assets/${game.cover}`;
    picture.alt = `${game.title}游戏画面`;
    panel.querySelector('h2').textContent = game.title;
    panel.querySelector('.workshop-game-tags').textContent = game.tags;
    panel.dataset.gameId = game.id;
    panel.setAttribute('aria-description', '在线玩');
    opener?.setAttribute('aria-controls', panel.id);
    opener?.setAttribute('aria-expanded', 'true');
    position(); panel.showModal(); changeState(true);
    closeButton.focus({ preventScroll: true });
    startGame(game);
    // Keep the silhouette monotonic. Only the scale should overshoot.
    if (!reduced.matches) {
      animations = [
      panel.animate([{borderRadius:'50%'}, {borderRadius:'18px'}],
        { duration:580, easing:'cubic-bezier(.32,.06,.26,1)', fill:'backwards' }),
      panel.animate([{transform:'scale(.7,.55)'}, {transform:'scale(1)'}],
        { duration:620, easing:'cubic-bezier(.22,1.12,.36,1)', fill:'backwards' }),
      panel.animate([{opacity:0, filter:'blur(6px)'}, {opacity:1, filter:'blur(0)'}],
        { duration:260, easing:'ease-out', fill:'backwards' }),
      panel.querySelector('.workshop-game-top').animate([{transform:'scale(0)'},{transform:'none'}],{duration:700,delay:380,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}),
      panel.querySelector('.workshop-game-footer').animate([
        { opacity:0, transform:'translateY(102%)' }, { opacity:1, transform:'none' },
      ], { duration:800, delay:420, easing:'cubic-bezier(.22,1,.36,1)', fill:'backwards' })];
    }
    return true;
  }
  on(closeButton, 'click', () => close());
  on(panel, 'cancel', event => { event.preventDefault(); close(); });
  on(document, 'keydown', event => {
    if (event.key === 'Escape' && panel.open && document.fullscreenElement !== stage) { event.preventDefault(); close(); }
  });
  on(panel, 'click', event => {
    if (!panel.open || event.target !== panel) return;
    const bounds = panel.getBoundingClientRect();
    if (event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom) return;
    // Native backdrop clicks are retargeted to the dialog. Consume the completed
    // click before closing, so it cannot activate a card underneath the preview.
    event.preventDefault(); event.stopPropagation(); close();
  });
  on(window, 'resize', () => { if(closing) close({immediate:true}); else stopReveal(); if (panel.open) position(); });
  on(reduced, 'change', () => { if (reduced.matches) { if(closing) close({immediate:true}); else stopReveal(); } });
  on(panel.querySelector('.workshop-game-refresh'), 'click', () => {
    const game = games.get(panel.dataset.gameId);
    if (!game || closing || !panel.open) return;
    unloadGame();
    startGame(game);
  });
  on(fullscreenButton, 'click', async () => {
    if (closing) return;
    stopReveal();
    const requestVersion = version;
    try {
      if (document.fullscreenElement === stage) await document.exitFullscreen();
      else if (stage.requestFullscreen) {
        await stage.requestFullscreen();
        if ((disposed || !panel.open || requestVersion !== version) && document.fullscreenElement === stage) await document.exitFullscreen();
      }
      else live.textContent = '当前浏览器不支持全屏查看';
    } catch { if (!disposed && panel.open && requestVersion === version) live.textContent = '暂时无法进入全屏，请重试'; }
  });
  on(document, 'fullscreenchange', () => {
    const active = document.fullscreenElement === stage;
    fullscreenButton.setAttribute('aria-label', active ? '退出全屏' : '全屏查看');
    fullscreenButton.setAttribute('aria-pressed', String(active));
  });
  function destroy() {
    if (disposed) return;
    disposed = true; close({ restoreFocus:false, immediate:true }); controller.abort(); panel.remove();
    signal?.removeEventListener('abort', destroy);
  }
  signal?.addEventListener('abort', destroy, { once:true });
  return { open, close, destroy };
}
