// Current Figma composition, with local game groups and media retained, 2026-12-01.
import { renderGameRating, renderWorkshopBadge, resolveCardId } from './game-card-ui.js';
import { discoveryGroups } from './discovery-data.js';
import { renderLandingGamePanel } from './landing-game-tabs.js?v=1216-more';
const asset = file => `./assets/${file}`;
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image = (file, alt = '', cls = '', attributes = '') => `<img src="${asset(file)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} ${attributes}>`;
const arrow = 'de8dd39c-dcc3-4282-b9d8-8665d34c91ce.svg';
const heading = (title, file = arrow) => `<h2 class="u-heading"><span>${esc(title)}</span>${image(file)}</h2>`;

const heroGames = [
  { id:2720109, category:'冒险 · 卡通 · 收集', title:'砸墙越狱', tag:'新游', tagType:'new', cover:'fe305af7-1212-469e-897d-893690498b8e.png', icon:'129d554e-9024-4678-b299-2b48a6c5b924.png' },
  { id:2725410, category:'卡通 · 休闲益智 · 宠物', title:'种个猫', tag:'推荐', tagType:'recommend', cover:'639502d3-b032-478b-94d1-4e485fc6a1f3.png', icon:'f0ed678c-1886-487c-be5c-ff44cb1fff39.png' },
  { id:2718242, category:'模拟 · 写实 · 生活模拟', title:'削土豆模拟', tag:'50.7万热度', tagType:'heat', cover:'89f136ba-7b40-4365-b42b-96b976fd0ec5.png', icon:'d499e0db-9e66-41ba-a4b6-06039f3e46e2.png' },
  { id:2723421, category:'模拟 · 沙盒 · 像素', title:'灾难模拟器(玩家汉化)', tag:'50.7万热度', tagType:'heat', cover:'9bfbbd84-c34c-4c92-8ec2-cf91a95b6514.png', icon:'b3930cfc-a20c-42b0-a62e-5f74babbd563.png' }
];

function heroVideo(id, poster) {
  return `<video class="u-hero-cover u-hero-video" data-hero-video="${id}" muted loop playsinline preload="metadata" poster="${asset(poster)}" tabindex="-1" aria-hidden="true"><source src="${asset(`videos/${id}.mp4`)}" type="video/mp4"></video>`;
}

export function renderHero() {
  return `<section class="u-hero" id="hero" aria-label="特色精选" data-node-id="40020:6177">
    <article class="u-hero-main">
      ${image('580743b1-d68c-425c-86da-c7f04524e55a.png','公路之王养家版','u-hero-cover','fetchpriority="high"')}
      ${heroVideo(2701583,'580743b1-d68c-425c-86da-c7f04524e55a.png')}
      <div class="u-hero-main-shade"></div>${renderWorkshopBadge(2701583)}
      <div class="u-hero-main-content">
        ${image('48e82092-2e30-4279-9c84-ebf067733887.png','','u-main-game-icon')}
        <div class="u-hero-copy"><h1>公路之王养家版</h1><p>${renderGameRating(2701583)}<span class="u-hero-description">开车接单、升级座驾，慢慢经营自己的生活。</span></p></div>
        <button class="u-play-main" type="button" data-preview-action="公路之王养家版" data-game-id="2701583"><span>开始游戏</span><span class="u-play-flare">${image('1ef3f699-2e3d-46e1-81de-e696926132cb.svg')}</span></button>
      </div>
    </article>
    <div class="u-hero-small-grid">${heroGames.map(game => `<button class="u-hero-small" type="button" data-preview-action="${esc(game.title)}" data-game-id="${game.id}">${image(game.cover,game.title,'u-hero-cover')}${game.id === 2718242 ? heroVideo(game.id,game.cover) : ''}<span class="u-hero-small-shade"></span><span class="game-card-badges">${renderWorkshopBadge(game, game.tag ? `<span class="u-hero-tag u-hero-tag-${game.tagType}">${game.tagType === 'heat' ? `<span class="u-hero-heat-icon">${image('768d5f91-5ea3-406f-b8f5-c5da964dbe70.svg')}</span>` : ''}<span>${game.tag}</span></span>` : '')}</span><span class="u-hero-small-content">${image(game.icon,'','u-small-game-icon')}<span class="u-hero-small-copy"><span class="u-hero-small-title">${esc(game.title)}</span><span class="u-hero-byline">${renderGameRating(game)}<span class="u-hero-category">${esc(game.category)}</span></span></span></span></button>`).join('')}</div>
  </section>`;
}

const trending = [
  ['77793','樱花校园模拟器','8.7','二次元TOP1','05a88aa4-d374-46c5-81d9-9ca960f0161f.png','2147e047-6322-4c5f-b2ec-61175b538bbd.png'],
  ['2717642','+1力量投掷：喂养做宠物（捉宠玩法上线）','6.5','休闲益智TOP1','ced020d7-556b-4372-83fe-989a6bfa2e71.png','b9a0ee1e-dbdc-4909-9df5-4e2d41251f5d.png'],
  ['2725278','砸墙越狱模拟器','9.1','Steam移植TOP1','9891d153-11f5-48e0-94cd-8acc5d102cc1.png','37cf98ea-ab78-4af5-a07c-1f413074f5dc.png'],
  ['1298982','奥特曼传奇英雄2','7.8','科幻TOP1','f2238f70-75e5-4c11-9f31-b79c02818239.png','996484b4-bcb8-4a21-99e9-cc8f5c3d8d77.png'],
  ['2728036','超级不是英雄','9.7','乱斗TOP1','e9153feb-3878-46e3-9325-1bd1da551db7.png','02dd3b31-2cea-451d-abc8-ef2c3434bf69.png'],
  ['2728203','钓一条幸运鱼【玩家自制】','8.3','钓鱼TOP1','68c0228c-595e-4653-9ea4-24188f228f32.png','aedf28bc-fd8b-4734-9389-e067b97e849f.png'],
  ['964472','饥困荒野-饥荒IP正版手游','9','科幻·卡通','066ed962-5d33-4749-8412-6c849001f526.png'],
  ['549938','233捏脸模拟器','8.5','科幻·卡通','6857d97c-bee2-44a4-a339-b70a69eb780f.png']
];

function renderTrending() {
  return `<section class="u-trending" id="trending" data-node-id="40004:6159"><header class="u-trending-heading"><h2 class="u-heading">正在热玩</h2><div class="u-trending-navigation"><button type="button" class="u-trending-prev" data-trending-direction="-1" aria-label="上一组热玩游戏" disabled>${image('e54aeb8b-f7aa-4173-98b7-7f9940a154c9.svg')}</button><button type="button" class="u-trending-next" data-trending-direction="1" aria-label="下一组热玩游戏">${image('1d11bef7-5256-4683-92ef-06f38587039b.svg')}</button></div></header><div class="u-trending-track" tabindex="0" aria-label="正在热玩游戏，可横向滚动">${trending.map(([id,title,score,tag,cover,underlay],i)=>`<button class="u-trending-card" type="button" data-preview-action="${esc(title)}"${id?` data-game-id="${id}"`:' data-identity-unverified="true"'}><span class="u-trending-cover">${image(underlay || 'fee7c308-074b-466d-bd70-17b231e47dcb.png','','u-trending-underlay')}${image(cover,title,'u-trending-poster')}<span class="u-rank u-rank-${i+1}" aria-label="第${i+1}名"><span class="u-rank-body">${i<3?image('c2a747da-f78c-498e-a98d-fe96d71183d3.svg','','u-rank-laurel-left'):''}<b>${i+1}</b>${i<3?image('25e5be00-82b7-40eb-bcba-1ffb106e38e2.svg'):''}</span><span class="u-rank-fold"></span></span></span><span class="u-trending-name" title="${esc(title)}">${esc(title)}</span><span class="u-trending-meta"><span class="u-score">${image('5784a42c-70f3-410d-be57-02e463795024.svg')}<b>${score}</b></span>${i<6?`<span class="u-ranking-tag">${image('c6dc1ce7-4804-40df-8a60-6d7c4b6ac0ad.svg','', 'u-laurel-left')}<span>${tag}</span>${image('e0dd1c68-68b2-4088-a9cd-da2c619137d3.svg')}</span>`:`<span class="u-neutral-tag">${tag}</span>`}</span></button>`).join('')}</div></section>`;
}

export function renderPopularCategories() {
  return renderLandingGamePanel();
}

// These status labels are the current Figma snapshot for these exact games.
const discoveryBadges = {
  '2417844':'new', '1088065':'new',
  '778673':'heat', '2417845':'heat', '921099':'heat',
  '1436756':'recommend', '2284329':'recommend', '1314969':'new'
};

function renderDiscoveryBadge({ id, badge }) {
  const type = badge ?? discoveryBadges[String(id)];
  if (type === 'heat') return `<span class="u-discovery-badge u-heat-tag"><span class="u-heat-glyph">${image('discovery-current/heat.svg')}</span><span>50.7万热度</span></span>`;
  if (type === 'new') return '<span class="u-discovery-badge u-new-tag">新游</span>';
  if (type === 'recommend') return '<span class="u-discovery-badge u-recommend-tag">推荐</span>';
  return '';
}

function renderDiscoveryCard(game) {
  const { id, title, description, cover, stats = [], author } = game;
  const statistics = stats.map(({label,value}) => `<span aria-label="${esc(value)} ${esc(label)}">${label === '赞' ? image('f8e8bbc5-d421-418e-ad37-caff5ad628a0.svg') : image('72740b46-de75-4b1a-ba17-29d3fe785431.svg')}<span>${esc(value)}</span></span>`).join('');
  return `<article class="u-discovery-card">
    <button class="u-discovery-cover" type="button" data-preview-action="${esc(title)}" data-game-id="${esc(id)}" aria-label="${esc(title)}">
      ${image(cover,'','u-discovery-poster','loading="lazy" decoding="async"')}
      <span class="u-discovery-shade"></span>
      <span class="game-card-badges">${renderWorkshopBadge(game, renderDiscoveryBadge(game))}</span>
      <span class="u-discovery-stats"><span class="u-stat-group">${statistics}</span></span>
    </button>
    <div class="game-card-title-row"><h3 title="${esc(title)}">${esc(title)}</h3>${renderGameRating(game)}</div>
    ${description ? `<p class="u-game-description" title="${esc(description)}" hidden>${esc(description)}</p>` : ''}
    ${author ? `<div class="u-author">${author.avatar ? image(author.avatar,'','u-author-avatar') : ''}<span>${esc(author.name)}</span></div>` : ''}
  </article>`;
}

export function renderDiscovery() {
  const games = discoveryGroups.find(group => group.key === 'relax').games;
  return `<section class="u-discovery" id="discovery" data-node-id="40004:6217" aria-label="创作者与代表作">
    ${heading('好友一起玩')}
    <div class="u-discovery-viewport home-shelf"><div class="u-discovery-grid" id="works-grid">${games.map(renderDiscoveryCard).join('')}</div></div>
  </section>`;
}

export function renderUpperSections() {
  return `<div class="u-sections">${renderHero()}${renderTrending()}${renderDiscovery()}</div>`;
}
