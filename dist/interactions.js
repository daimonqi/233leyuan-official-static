// Local interactions: page content is the source of truth; no account writes or simulated launches.
import { renderThemeGames } from './sections-lower.js?v=1214-r25';
import { moreGames } from './lower-more-data.js';
import { setupSearchUI } from './search-ui.js?v=1214-r25';
import { setupWorkshopDialog } from './workshop-dialog.js';

const OFFICIAL = 'https://www.233leyuan.com';
const VIDEOS = {
  '2701583':'./assets/videos/2701583.mp4', '2718242':'./assets/videos/2718242.mp4',
  '2725278':'./assets/videos/2725278.mp4', '2632068':'./assets/videos/2632068.mp4'
};
// IDs read from the corresponding Figma reference data-name attributes.
const LOWER_IDS = {
  '打工生活模拟器':'2163033', '人生重开模拟器':'2437487', '美少女成长计划':'1823180', '逆袭人生模拟器':'2693298', '从零开始送外卖':'2720130',
  '鹅救援：螺旋排序':'2725822', '割绳子':'2718153', '放开茶叶蛋':'2673573', '弹弓堡垒':'2689920', '箭头解谜':'2682608',
  '疯狂小人乱斗':'2727165', '双人竞技盒':'1929067', '双人像素世界冒险2':'2684512', '森林冰火人 1':'2702957', '双人大乐斗':'2376567',
  '粉末世界':'2159418', '世界·拓建':'2708191', '捏脸大王':'2680629', '细胞实验室':'2447408', '灾难模拟器(玩家汉化)':'2723421',
  '解压小厨房':'2674483', '收纳行家':'2049863', '海岛清洁模拟器':'2707032', 'CRAX此刻脆:解压捏捏直播':'2716546', '割草大亨':'2688365'
};
const CATEGORY_TARGETS = {
  '脑洞解压':'relax', '休闲益智':'brain', '模拟':'life', '冒险':'hero', '沙盒':'create', '策略':'brain',
  '模拟经营':'life', '自由创造':'create', '双人派对':'friends', '悬疑解谜':'brain', '人生选择':'life'
};
const CARD_SELECTOR = '.u-hero-main,.u-hero-small,.u-trending-card,.u-discovery-card,.u-shelf-game,.s-shelf-game,.l-game-card,.l-creator-work,.l-mosaic-card,.l-overseas-card,.l-life-recommendation,.u-popular-card';
const normalize = value => value.normalize('NFKC').toLocaleLowerCase().replace(/[\s·:：()（）《》！!，,。-]/g, '');
let previousCleanup;

export function setupInteractions() {
  previousCleanup?.();
  const controller = new AbortController();
  const { signal } = controller;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const disposers = [];
  const stopPreviews = [];
  const on = (node, event, handler, options = {}) => node?.addEventListener(event, handler, { ...options, signal });
  const catalog = new Map();
  const gamesByCard = new WeakMap();
  const knownIds = new Map(Object.entries(LOWER_IDS));
  document.querySelectorAll('[data-game-id][data-preview-action]').forEach(node => knownIds.set(node.dataset.previewAction, node.dataset.gameId));
  document.querySelectorAll('.l-work-link').forEach(link => {
    const title = link.closest('.l-creator-work')?.querySelector('h4')?.textContent.trim();
    const match = link.href.match(/^https:\/\/www\.233leyuan\.com\/game-detail\/(\d+)\/?$/);
    if (title && match) knownIds.set(title, match[1]);
  });

  const live = document.createElement('div');
  live.className = 'i-sr-only';
  live.setAttribute('role', 'status');
  live.setAttribute('aria-live', 'polite');
  document.body.append(live);

  const dialog = document.createElement('dialog');
  dialog.className = 'i-dialog account-panel';
  dialog.setAttribute('aria-labelledby', 'i-dialog-title');
  dialog.innerHTML = '<button class="i-dialog-close" type="button" aria-label="关闭登录">×</button><div class="i-dialog-body"></div>';
  document.body.append(dialog);
  const dialogBody = dialog.querySelector('.i-dialog-body');
  const closeButton = dialog.querySelector('.i-dialog-close');
  let returnFocus = null;
  let oldOverflow = '';
  let oldPadding = '';
  const workshopUI = setupWorkshopDialog({ signal, live, beforeOpen: () => {
    closeSearch();
    stopPreviews.forEach(stop => stop());
    if (dialog.open) { returnFocus = null; dialog.close(); }
  } });
  on(document, 'workshop-game-open', event => {
    const { card, source } = event.detail;
    workshopUI.open(card.dataset.gameId, source.querySelector('.workshop-expand'));
  });

  function showDialog(html, opener) {
    closeSearch();
    workshopUI.close({ restoreFocus:false });
    stopPreviews.forEach(stop => stop());
    returnFocus = opener instanceof HTMLElement ? opener : document.activeElement;
    dialogBody.innerHTML = html;
    if (!dialog.open) {
      oldOverflow = document.body.style.overflow;
      oldPadding = document.body.style.paddingRight;
      const gap = window.innerWidth - document.documentElement.clientWidth;
      if (gap) document.body.style.paddingRight = `${parseFloat(getComputedStyle(document.body).paddingRight) + gap}px`;
      document.body.style.overflow = 'hidden';
      dialog.showModal();
    }
    closeButton.focus({ preventScroll: true });
  }

  function openGame(game, opener) {
    if (opener?.matches('.c-resource-game') && workshopUI.open(game.id, opener)) return;
    const source = game.id ? `${OFFICIAL}/game-detail/${game.id}` : OFFICIAL;
    closeSearch();
    window.open(source, '_blank', 'noopener,noreferrer');
  }

  function showLogin(opener) {
    showDialog(loginMarkup(), opener);
  }
  on(dialog, 'click', event => {
    const tab = event.target.closest('[data-login-method]');
    if (!tab) return;
    const phone = tab.dataset.loginMethod === 'phone';
    dialog.querySelectorAll('[data-login-method]').forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
    dialog.querySelector('[data-login-fields]').innerHTML = loginFields(phone);
  });

  on(closeButton, 'click', () => dialog.close());
  on(dialog, 'click', event => {

    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
  on(dialog, 'close', () => {

    document.body.style.overflow = oldOverflow;
    document.body.style.paddingRight = oldPadding;
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });

  function registerCard(card) {
    if (card.classList.contains('c-resource-copy')) return;
    if (gamesByCard.has(card)) return;
    const button = card.matches('[data-game-id]') ? card : card.querySelector('[data-game-id]');
    const title = (button?.dataset.previewAction || card.querySelector('h1,h3,h4,.u-trending-name')?.textContent || card.getAttribute('aria-label') || card.getAttribute('title') || '').trim();
    const poster = card.querySelector('.u-hero-cover:not(video),.u-trending-poster,.u-discovery-poster,.s-cover,.l-game-cover,.l-work-cover,.l-mosaic-image,.l-overseas-cover') || card.querySelector('img');
    if (!title || !poster) return;
    // Overseas reference links repeat one ID across different artwork; never use them as identity evidence.
    const unverifiedIdentity = card.matches('[data-identity-unverified="true"]') || (card.matches('.l-overseas-card') && card.dataset.identityVerified !== 'true');
    const id = unverifiedIdentity ? null : button?.dataset.gameId || knownIds.get(title) || null;
    const description = card.querySelector('.u-hero-copy p,.u-game-description,.u-popular-copy p,.l-game-copy p,.l-work-copy p,.u-neutral-tag,.u-ranking-tag')?.textContent.trim() || '';
    const game = { title, image:poster.getAttribute('src'), id, description, section:card.closest('section')?.querySelector('h2')?.textContent.trim(), video:VIDEOS[id] || null };
    gamesByCard.set(card, game);
    const key = normalize(title);
    if (!catalog.has(key) || (!catalog.get(key).id && id)) catalog.set(key, game);
    card.classList.add('i-game-card');
    if (!card.matches('a,button') && !card.querySelector('a,button')) {
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `查看${title}详情`);
    }
    const actionable = card.matches('a,button,[role="button"]') ? card : card.querySelector('button,a');
    if (card.matches('.c-resource-game')) actionable?.setAttribute('aria-haspopup', 'dialog');
    on(card, 'click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      openGame(game, actionable);
    });
    if (card.getAttribute('role') === 'button') on(card, 'keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openGame(game, card); }
    });

    // The hero media controller owns existing hero videos. This only handles additional same-game cards.
    if (game.video && !card.querySelector('[data-hero-video]') && !card.matches('.u-popular-card,.c-resource-game')) {
      const picture = card.querySelector('.l-game-picture,.l-work-picture,.u-trending-cover,.u-discovery-cover') || card;
      picture.classList.add('i-preview-host');
      const video = document.createElement('video');
      video.className = 'i-preview-video';
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'none';
      video.tabIndex = -1;
      video.setAttribute('aria-hidden', 'true');
      picture.append(video);
      let timer = 0;
      let wanted = false;
      const stop = () => { wanted = false; clearTimeout(timer); video.pause(); video.classList.remove('i-preview-playing'); };
      stopPreviews.push(stop);
      const start = () => {
        if (matchMedia("(width < 834px)").matches || reduceMotion.matches || document.hidden || dialog.open) return;
        wanted = true;
        timer = window.setTimeout(async () => {
          if (!wanted) return;
          if (!video.getAttribute('src')) video.src = game.video;
          try { await video.play(); if (wanted) video.classList.add('i-preview-playing'); else video.pause(); } catch { stop(); }
        }, 220);
      };
      on(picture, 'pointerenter', event => { if (event.pointerType !== 'touch') start(); });
      on(picture, 'pointerleave', stop);
      on(card, 'focusin', start);
      on(card, 'focusout', stop);
      on(video, 'error', stop);
      on(document, 'visibilitychange', stop);
      on(reduceMotion, 'change', stop);
      const observer = new IntersectionObserver(entries => { if (!entries[0].isIntersecting) stop(); });
      observer.observe(card);
      disposers.push(() => { stop(); observer.disconnect(); video.remove(); });
    }
  }
  document.querySelectorAll(CARD_SELECTOR).forEach(registerCard);
  on(document, 'landing-games-changed', event => event.detail.grid.querySelectorAll('.u-popular-card').forEach(registerCard));

  const search = document.querySelector('.search-box input');
  const searchBox = document.querySelector('.search-box');
  const searchUI = setupSearchUI({ search, searchBox, catalog, openGame, signal, live });
  function closeSearch() { searchUI.close(); }
  disposers.push(() => searchUI.destroy());
  const discoveryTabs = [...document.querySelectorAll('.u-category[role="tab"]')];
  const discoveryPanels = [...document.querySelectorAll('.u-discovery-grid[role="tabpanel"]')];
  const selectDiscoveryTab = tab => {
    if (tab.getAttribute('aria-selected') === 'true') return;
    stopPreviews.forEach(stop => stop());
    for (const item of discoveryTabs) {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      item.classList.toggle('u-category-active', selected);
    }
    for (const panel of discoveryPanels) panel.hidden = panel.id !== tab.getAttribute('aria-controls');
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    live.textContent = `已切换到${tab.dataset.previewAction}，${panel.querySelectorAll('.u-discovery-card').length}款游戏`;
  };
  discoveryTabs.forEach((tab, index) => {
    on(tab, 'click', () => selectDiscoveryTab(tab));
    on(tab, 'keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % discoveryTabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + discoveryTabs.length) % discoveryTabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = discoveryTabs.length - 1;
      else return;
      event.preventDefault();
      discoveryTabs[next].focus({ preventScroll:true });
      selectDiscoveryTab(discoveryTabs[next]);
    });
  });

  const categoryCards = [...document.querySelectorAll('.l-category-card')];
  let highlightTimer;
  for (const card of categoryCards) {
    const title = (card.dataset.previewAction || card.querySelector('h3')?.textContent || '').trim();
    const target = document.getElementById(card.dataset.sectionTarget || CATEGORY_TARGETS[title]);
    if (!target) continue;
    const targetName = target.querySelector('h2')?.textContent.trim() || title;
    card.setAttribute('title', `浏览${targetName}`);
    if (!card.matches('button')) { card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-pressed', 'false'); }
    const activate = () => {
      const group = card.closest('.l-category-grid');
      group.querySelectorAll('.l-category-card').forEach(item => {
        item.setAttribute('aria-pressed', String(item === card));
      });
      document.querySelectorAll('.i-section-highlight').forEach(item => item.classList.remove('i-section-highlight'));
      target.classList.add('i-section-highlight');
      target.scrollIntoView({ behavior:reduceMotion.matches ? 'instant' : 'smooth', block:'start' });
      live.textContent = `已定位到${targetName}`;
      clearTimeout(highlightTimer);
      highlightTimer = setTimeout(() => target.classList.remove('i-section-highlight'), 1600);
    };
    on(card, 'click', activate);
    if (!card.matches('button')) on(card, 'keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); } });
  }

  const trendingTrack = document.querySelector('.u-trending-track');
  const trendingButtons = [...document.querySelectorAll('[data-trending-direction]')];
  if (trendingTrack && trendingButtons.length) {
    const updateTrendingControls = () => trendingButtons.forEach(button => {
      button.disabled = Number(button.dataset.trendingDirection) < 0
        ? trendingTrack.scrollLeft <= 1
        : trendingTrack.scrollLeft + trendingTrack.clientWidth >= trendingTrack.scrollWidth - 1;
    });
    trendingButtons.forEach(button => on(button, 'click', () => {
      trendingTrack.scrollBy({ left:Number(button.dataset.trendingDirection) * (trendingTrack.clientWidth + 12), behavior:reduceMotion.matches ? 'instant' : 'smooth' });
    }));
    on(trendingTrack, 'scroll', updateTrendingControls, { passive:true });
    const observer = new ResizeObserver(updateTrendingControls);
    observer.observe(trendingTrack);
    disposers.push(() => observer.disconnect());
    updateTrendingControls();
  }

  document.querySelectorAll('[data-more-section]').forEach(button => {
    const section = document.getElementById(button.dataset.moreSection);
    const grid = section?.querySelector('.l-game-grid');
    if (!grid) return;
    const label = section.querySelector('h2')?.textContent.trim() || '精选游戏';
    const originalCards = [...grid.children].filter(card => !card.hasAttribute('data-more-card'));
    const ids = new Set(originalCards.map(card => card.dataset.gameId).filter(Boolean));
    const titles = new Set(originalCards.map(card => normalize(card.querySelector('h3')?.textContent.trim() || '')));
    const additionalGames = (moreGames[button.dataset.moreSection] || []).filter(game => {
      const id = String(game.id || '');
      const title = normalize(game.title);
      if ((id && ids.has(id)) || titles.has(title)) return false;
      if (id) ids.add(id);
      titles.add(title);
      return true;
    });
    const extraCards = [...grid.children].filter(card => card.hasAttribute('data-more-card'));
    const moreRow = button.closest('.l-more-row');
    let visibleCount = extraCards.length;
    let expandCount = Number(button.dataset.moreClickCount || 0);
    const updateMoreButton = () => {
      const finished = expandCount >= 2 || visibleCount >= additionalGames.length;
      button.firstElementChild.textContent = '查看更多';
      if (moreRow) moreRow.hidden = finished;
      button.disabled = finished;
      button.setAttribute('aria-controls', grid.id);
      button.setAttribute('aria-expanded', String(visibleCount > 0));
      button.setAttribute('aria-label', `查看更多${label}游戏`);
    };
    updateMoreButton();
    on(button, 'click', event => {
      if (expandCount >= 2 || visibleCount >= additionalGames.length) return;
      const columns = getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length || 1;
      const previousCount = visibleCount;
      visibleCount = Math.min(visibleCount + columns * 2, additionalGames.length);
      if (extraCards.length < visibleCount) {
        const previousChildCount = grid.children.length;
        grid.insertAdjacentHTML('beforeend', renderThemeGames(additionalGames.slice(extraCards.length, visibleCount)));
        [...grid.children].slice(previousChildCount).forEach(card => {
          card.setAttribute('data-more-card', '');
          extraCards.push(card);
          registerCard(card);
        });
      }
      expandCount += 1;
      button.dataset.moreClickCount = String(expandCount);
      updateMoreButton();
      live.textContent = `${label}新增${visibleCount - previousCount}款游戏，当前展示${originalCards.length + visibleCount}款`;
      if (event.detail === 0 || moreRow?.hidden) {
        const firstNewCard = extraCards[previousCount];
        firstNewCard?.focus({ preventScroll: true });
        if (event.detail === 0) firstNewCard?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    });
  });

  document.querySelectorAll('.download-actions button').forEach((button, i) => on(button, 'click', () => {
    const platform = button.dataset.downloadPlatform || (i === 0 ? 'app' : 'pc');
    window.open(`${OFFICIAL}/${platform === 'app' ? 'download' : 'pc-download'}`, '_blank', 'noopener,noreferrer');
  }));
  on(document.querySelector('.user-entry'), 'click', event => showLogin(event.currentTarget));
  document.querySelectorAll('.l-creator-follow,.l-creator-actions button').forEach(button => on(button, 'click', () => showLogin(button)));
  document.querySelectorAll('#main-nav button.nav-item').forEach(button => on(button, 'click', () => {
    document.querySelectorAll('#main-nav .nav-item').forEach(item => item.removeAttribute('aria-current'));
    button.setAttribute('aria-current', 'page');
    closeSearch();
  }));
  previousCleanup = () => {
    if (dialog.open) { dialog.close(); document.body.style.overflow = oldOverflow; document.body.style.paddingRight = oldPadding; }
    controller.abort();
    disposers.forEach(dispose => dispose());
    clearTimeout(highlightTimer);
    dialog.remove(); live.remove();
  };
  return previousCleanup;
}
function loginFields(phone) {
  const field = (label, placeholder, extra='') => `<a class="account-field" href="${OFFICIAL}/" target="_blank" rel="noopener noreferrer"><b>${label}</b><span>${placeholder}</span>${extra}</a>`;
  return phone ? field('手机号','请输入手机号')+field('验证码','请输入验证码','<small>获取验证码</small>') : field('账号','请输入账号')+field('密码','请输入密码');
}
function loginMarkup() {
  const policy='https://wstatic-01-ali.233leyuan.com/privacy/useragreement/';
  const link=(url,text)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  const providers=[['wechat','微信','#49cb65'],['qq','QQ','#119afa'],['tiktok','抖音','#13091b'],['kuaishou','快手','#ff7142']];
  return `<div class="account-grid">
    <div class="account-scan"><div class="account-brand"><b>233</b><strong>233<span>乐园</span></strong></div>
    <img src="./assets/header/official-qr.png" width="152" height="152" alt="233乐园官网二维码"><p>扫码打开官网</p></div>
    <div class="account-main">
    <h2 id="i-dialog-title" class="i-sr-only">登录 233 乐园</h2>
    <div class="account-methods"><button type="button" data-login-method="phone" aria-pressed="true">手机号登录</button><button type="button" data-login-method="account" aria-pressed="false">账号登录</button></div>
    <div class="account-fields" data-login-fields>${loginFields(true)}</div>
    <a class="account-login" href="${OFFICIAL}/" target="_blank" rel="noopener noreferrer">前往官网登录</a>
    <div class="account-terms"><input type="checkbox" aria-label="已阅读并同意相关协议">已阅读并同意&nbsp;${link(policy+'use_policy_233ly_20220707.html','用户协议')}、${link(policy+'privacy_policy_233ly.html','隐私政策')}&nbsp;和&nbsp;${link(policy+'privacy_policy_233ly.html','儿童守护协议')}</div>
    <div class="account-social">${providers.map(([k,label,color])=>link(OFFICIAL+'/',`<span style="background:${color}"><img src="./assets/header/${k}.svg" width="21" height="21" alt=""></span>${label}登录`)).join('')}</div>
    </div></div>`;
}
