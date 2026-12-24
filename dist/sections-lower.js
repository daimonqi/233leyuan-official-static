// Current lower-page layout; content and exact Figma asset identities live in lower-data.js.
import { renderGameRating, renderWorkshopBadge, resolveCardId } from './game-card-ui.js';
import { lowerData } from './lower-data.js';
import { defaultGames } from './home-featured-data.js';

const asset = file => './assets/' + file;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image = (file, cls = '', alt = '', attrs = '') => `<img src="${asset(file)}" alt="${esc(alt)}" class="${cls}" loading="lazy" decoding="async" ${attrs}>`;
const defaultArrow = lowerData.story.arrow;
const heading = (title, arrow = defaultArrow) => `<div class="l-heading"><h2>${esc(title)}</h2>${image(arrow, 'l-chevron')}</div>`;
const identity = game => resolveCardId(game) ? ` data-game-id="${esc(resolveCardId(game))}" data-preview-action="${esc(game.title)}"` : '';
const coverStyle = game => `style="--l-cover-fit:${game.coverFit || 'cover'};--l-cover-position:${game.coverPosition || '50% 50%'}"`;

function gameCard(game, categoryPill = false) {
  const author = game.creator;
  return `<article class="l-game-card${author ? ' l-game-has-creator' : ''}" data-node-id="${esc(game.node)}"${identity(game)}>
    <div class="l-game-picture">${image(game.cover, 'l-game-cover', game.title, coverStyle(game))}${renderWorkshopBadge(game)}<div class="l-game-category">${categoryPill ? `<span class="l-game-category-label">${String(game.category ?? '').split(' · ').map(tag => '<span class="l-game-tag">' + esc(tag) + '</span>').join(' · ')}</span>` : esc(game.category)}</div></div>
    <div class="l-game-info"><div class="l-game-copy">
      <div class="game-card-title-row"><h3 title="${esc(game.title)}">${esc(game.title)}</h3>${renderGameRating(game)}</div>
      <div class="l-game-meta">${author ? `<span class="l-game-creator">${image(author.avatar, 'l-game-avatar')}<span title="${esc(author.name)}">${esc(author.name)}</span></span><span class="l-meta-separator" aria-hidden="true">·</span>` : ''}<p title="${esc(game.meta)}">${esc(game.meta)}</p></div>
    </div></div>
  </article>`;
}

export function renderThemeGames(games) {
  return games.map(game => gameCard(game, true)).join('');
}

const themeDescriptions = {
  story:'换个身份，走进故事里的另一种人生',
  brain:'换个思路，解开眼前的难题',
  create:'从一块积木开始，搭出你的世界',
  relax:'玩上几分钟，给心情放个假'
};
export function renderTheme(key) {
  const section = lowerData[key];
  return `<section class="l-section l-themed-section" id="${key}" data-node-id="${section.node}">
    <div class="l-heading"><h2>${esc(section.title)}</h2>${themeDescriptions[key] ? `<span class="theme-description">· ${esc(themeDescriptions[key])}</span>` : ""}</div>
    <div class="l-theme-content"><div class="home-shelf"><div class="l-game-grid" id="${key}-game-grid">${renderThemeGames(section.cards)}</div></div>
      <div class="l-more-row"><span class="l-more-line" style="background-image:url('${asset(section.moreLine)}')" aria-hidden="true"></span><button class="l-more-button" type="button" data-more-section="${key}" aria-controls="${key}-game-grid" aria-expanded="false" aria-label="查看更多${esc(section.title)}游戏"><span>查看更多</span><span class="l-more-icon" aria-hidden="true">${image(section.moreIcon)}</span></button><span class="l-more-line" style="background-image:url('${asset(section.moreLine)}')" aria-hidden="true"></span></div>
    </div>
  </section>`;
}

export function renderLifeSection() {
  const section = lowerData.life;
  return `<section class="l-section l-life-section" id="life" data-node-id="${section.node}">
    <div class="l-life-recommendations">
      <header class="l-life-header"><div class="l-life-title"><h2>${esc(section.title)}</h2>${image(section.arrow, 'l-chevron')}</div><p>${esc(section.description)}</p></header>
      <div class="l-life-list">${section.recommendations.map(game => `<article class="l-game-card l-life-recommendation" data-node-id="${game.node}"${identity(game)}>
        <div class="l-game-picture">${image(game.cover, 'l-game-cover', game.title, coverStyle(game))}${renderWorkshopBadge(game)}</div>
        <div class="l-game-copy"><div class="game-card-title-row"><h3 title="${esc(game.title)}">${esc(game.title)}</h3>${renderGameRating(game)}</div><p>${esc(game.description)}</p></div>
      </article>`).join('')}</div>
    </div>
    <div class="l-game-grid l-life-grid">${section.cards.map(game => gameCard(game)).join('')}</div>
  </section>`;
}

function overseasSection() {
  const section = lowerData.overseas;
  return `<section class="l-section" id="overseas" data-node-id="${section.node}">${heading(section.title, section.arrow)}
    <div class="l-overseas-grid">${section.cards.map(game => `<article class="l-overseas-card" style="--l-poster-color:${game.color}" data-node-id="${game.node}"${identity(game)}${game.identityVerified ? ' data-identity-verified="true"' : ''}>
      ${image(game.cover, 'l-overseas-cover', game.title, `style="height:${game.height};left:${game.left};width:${game.width}"`)}<div class="l-overseas-gradient" aria-hidden="true"></div>
      <div class="l-overseas-top"><span class="l-acceleration-tag">${image(game.accelerationIcon)}<span>${esc(game.accelerationLabel)}</span></span></div>
      <div class="l-overseas-copy"><h3>${esc(game.title)}</h3><div class="l-overseas-meta"><span class="l-overseas-score"${game.score === null ? ' aria-label="暂无评分"' : ''}>${image(game.star, 'l-score-star')}<span>${game.score === null ? '—' : esc(game.score)}</span></span><span class="l-overseas-heat">${esc(game.heat)}</span></div></div>
    </article>`).join('')}</div>
  </section>`;
}

// The published total and the number of featured covers can differ.
function renderCreatorWorks(author) {
  const available = [...new Set((author.images ?? author.covers ?? []).filter(Boolean))];
  const count = Math.min(4, Math.max(0, author.works ?? available.length));
  const covers = available.slice(0, count);
  const remaining = Math.max(0, (author.works ?? available.length) - 2);
  return `<div class="l-leaderboard-works" data-covers="${covers.length}" data-remaining="+${remaining}" aria-hidden="true">${covers.map(file => image(file, '', '', 'draggable="false"')).join('')}</div>`;
}

export function renderCreators() {
  const section = lowerData.creatorLeaderboard;
  const byName = name => section.authors.find(author => author.name === name);
  const work = id => `creator-leaderboard/work-${id}.jpg`;
  const [cat, radish, rice, wind] = ['白猫', '萝卜', '哈基米', '像风一样'].map(byName);
  const authors = [
    { ...cat, node:'42822:116990', likes:606, fans:4332, works:66660000, images:[defaultGames.find(game => game.id === 2715371).cover] },
    { ...radish, node:'42898:124615', likes:47, fans:624, works:9, images:[work(417), work(419)] },
    { ...rice, node:'42926:139078', likes:187, fans:1350, works:8, images:['580743b1-d68c-425c-86da-c7f04524e55a.png', work(421), work(422)] },
    { ...wind, node:'42903:14488', likes:96, fans:328, works:6, images:[work(423), work(424), work(425), work(426)] },
    ...section.authors.filter(author => ![cat,radish,rice,wind].includes(author))
  ];
  return `<section class="l-section l-creators-leaderboard" id="creators" aria-labelledby="creators-title" data-node-id="${section.node}">
    <header class="l-creator-leaderboard-heading" data-node-id="41914:27622"><h2 id="creators-title">${esc(section.title)}</h2>
      <a class="creator-join" href="https://dev.233leyuan.com/" target="_blank" rel="noopener noreferrer">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.5608 1.1076C12.0151 0.594954 13.3979 2.0029 12.8944 3.45163L10.0047 11.7666C9.44126 13.388 7.17194 13.4182 6.56559 11.8135L5.49165 9.1011C5.49171 9.10127 5.4916 9.10099 5.49165 9.1011L8.13297 6.4593C8.29644 6.29584 8.29644 6.03086 8.13297 5.86739C7.96949 5.70393 7.70449 5.70393 7.54102 5.86739L4.89608 8.51215L2.16631 7.49773L2.15748 7.49432C0.581693 6.86788 0.625135 4.60976 2.22494 4.04585L10.5608 1.1076Z" fill="white"/></svg><span class="publish-label"><span>AI游戏</span><span>一键发布</span></span><svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="m4.33 1.83 4.17 4.17-4.17 4.17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a><div class="l-creator-rank-entry"><button class="l-creator-leaderboard-rank" type="button" aria-expanded="false" aria-controls="creator-income" aria-haspopup="dialog">${image('workshop-dialog/income.svg', 'l-creator-rank-crown')}<span>${esc(section.rankLabel)}</span>${image('workshop-dialog/chevron.svg', 'l-creator-rank-arrow')}</button></div></header>
    <div class="l-creator-follow-viewport" data-carousel-align="start" data-node-id="41914:27629"><div class="l-creator-follow-grid">${authors.map(author => `<article class="l-leaderboard-card" data-node-id="${author.node}">
      <div class="l-leaderboard-identity">${image(author.avatar, 'l-leaderboard-avatar', author.name)}<div><h3>${esc(author.name)}</h3><p>${esc(author.account)}</p></div></div>
      <dl class="l-leaderboard-statistics"><div><dt>获赞</dt><dd>${formatCreatorCount(author.likes)}</dd></div><div><dt>粉丝</dt><dd>${formatCreatorCount(author.fans)}</dd></div><div><dt>作品</dt><dd>${formatCreatorCount(author.works)}</dd></div></dl>
      ${renderCreatorWorks(author)}
    </article>`).join('')}</div></div>
  </section>`;
}

const categoryTargets = {
  '双人游戏':'friends', '恐怖':'story', '跑酷':'discovery', '联机':'friends',
  '枪战':'friends', '音游':'overseas', '多人':'friends', '益智':'brain',
  '冒险':'discovery', '沙盒':'create', '动作':'discovery', '策略':'brain',
  '战争':'overseas', '悬疑':'story'
};

export function renderCategories() {
  const section = lowerData.categories;
  return `<section class="l-section l-categories-section" id="categories" aria-label="游戏分类" data-node-id="${section.node}">
    <div class="l-category-grid">${section.cards.map(item => `<button class="l-category-card" type="button" data-node-id="${item.node}" data-section-target="${categoryTargets[item.title]}" data-category-label="${esc(item.title)}" aria-pressed="false"><span class="l-category-icon">${image(item.icon)}</span><span>${esc(item.title)}</span></button>`).join('')}</div>
  </section>`;
}

export function renderLowerSections() {
  return `<div class="l-lower-sections">${overseasSection()}${renderTheme('story')}${renderCreators()}${renderTheme('brain')}${renderTheme('friends')}${renderCategories()}${renderTheme('create')}${renderTheme('relax')}</div>`;
}

function formatCreatorCount(value) {
  if (value >= 1e8) return Math.floor(value / 1e8) + ' 亿';
  return value >= 1e4 ? Math.floor(value / 1e4) + ' 万' : value;
}
