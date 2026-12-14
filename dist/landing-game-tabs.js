import { renderWorkshopBadge } from './game-card-ui.js';
import { workshopCards } from './workshop-data.js';
import { defaultGames } from './home-featured-data.js';
import { categoryGames } from './category-games-data.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tints = ['223,238,227','234,224,247','226,231,247','244,226,224','226,231,247','223,238,227','226,231,247','244,226,224'];
const defaultGroup = { games: defaultGames, moreUrl: 'https://www.233leyuan.com/mini-game' };
const groupFor = category => category === '233创作' ? defaultGroup : categoryGames[category];

// The first five creators are shared with the workshop carousel. Remaining profiles
// are from the corresponding /game-detail-h5/{id} pages, captured 2026-12-09.
const creators = new Map(workshopCards.filter(card => card.creator).map(card => [Number(card.id), card.creator]));
creators.set(2690110, { name: '星游戏', avatar: 'category-tabs/2690110-avatar.jpeg' });
creators.set(2701583, { name: '左手', avatar: 'category-tabs/2701583-avatar.jpeg' });
creators.set(2716168, { name: '天地大爱一家盟', avatar: 'category-tabs/2716168-avatar.jpeg' });

function renderCards(games) {
  return games.slice(0, 8).map((game, index) => {
    const creator = creators.get(Number(game.id));
    const cover = `<img${creator ? '' : ' class="u-popular-cover"'} src="./assets/${escape(game.cover)}" alt="" width="168" height="96" decoding="async"${game.coverFit === 'contain' ? ' style="object-fit:contain"' : ''}>`;
    const artwork = creator
      ? `<span class="u-popular-cover">${cover}${renderWorkshopBadge(game, '', 'icon')}</span>`
      : `<span class="u-popular-cover">${cover.replace(' class="u-popular-cover"', '')}${renderWorkshopBadge(game, '', 'icon')}</span>`;
    const profile = creator
      ? `<span class="u-workshop-creator"><img src="./assets/${escape(creator.avatar)}" width="22" height="22" alt=""><span>${escape(creator.name)}</span></span>`
      : '';
    return `<a class="u-popular-card${creator ? ' u-workshop-game' : ''}" href="https://www.233leyuan.com/game-detail/${escape(game.id)}" target="_blank" rel="noopener noreferrer" data-game-id="${escape(game.id)}" data-preview-action="${escape(game.title)}" style="--u-popular-tint:${tints[index]}">
      ${artwork}
      <div class="u-popular-copy"><h3>${escape(game.title)}</h3><p>${escape(game.description)}</p>${profile}</div>
    </a>`;
  }).join('');
}

export function renderLandingGamePanel() {
  return `<section class="u-popular" id="popular-categories" role="tabpanel" aria-labelledby="landing-category-tab-0" data-active-category="233创作" data-node-id="41373:9611"><div class="u-popular-grid">${renderCards(defaultGames)}</div><a class="landing-games-more" href="${defaultGroup.moreUrl}" target="_blank" rel="noopener noreferrer" aria-label="查看更多233创作游戏">更多<img src="./assets/category-tabs/more-chevron-right.svg" alt="" width="16" height="16"></a><span class="i-sr-only landing-games-status" role="status" aria-live="polite"></span></section>`;
}

export function setupLandingGameTabs(track, signal) {
  const panel = document.getElementById('popular-categories');
  if (!panel) return;
  const grid = panel.querySelector('.u-popular-grid');
  const more = panel.querySelector('.landing-games-more');
  const tabs = [...track.querySelectorAll('[role="tab"]')];
  let animation;
  function select(tab, focus = false) {
    const category = tab.dataset.category;
    const group = groupFor(category);
    if (!group) return;
    if (focus) tab.focus({ preventScroll: true });
    // Keep choices from the directory and keyboard in view without moving the page.
    const viewport = track.parentElement;
    const leftEdge = tab.offsetLeft - track.offsetLeft;
    const rightEdge = tab.offsetLeft + tab.offsetWidth + 24 - viewport.clientWidth;
    if (leftEdge < viewport.scrollLeft || rightEdge > viewport.scrollLeft) {
      viewport.scrollTo({
        left: leftEdge < viewport.scrollLeft ? leftEdge : rightEdge,
        behavior: focus || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    }
    if (panel.dataset.activeCategory === category) return;
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    }
    animation?.cancel();
    grid.innerHTML = renderCards(group.games);
    panel.dataset.activeCategory = category;
    panel.setAttribute('aria-labelledby', tab.id);
    more.href = group.moreUrl;
    more.setAttribute('aria-label', `查看更多${category}游戏`);
    panel.querySelector('.landing-games-status').textContent = `${category}，${group.games.slice(0, 8).length}款游戏`;
    document.dispatchEvent(new CustomEvent('landing-games-changed', { detail: { grid } }));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animation = grid.animate([{ opacity: .35, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab), { signal });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(tabs[next], true);
    }, { signal });
  });
  signal.addEventListener('abort', () => animation?.cancel(), { once: true });
}
