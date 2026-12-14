// Official ranking snapshots, 2026-12-07. The featured rating follows the homepage artwork.
const boards = [
  {
    slug: 'hot', title: '热度飙升', score: '8.5',
    description: '在开放的校园场景中自由扮演角色、探索互动，触发不同事件，解锁成就并体验多样剧情。',
    games: [
      { id: '77793', title: '樱花校园模拟器', tags: '模拟 · 二次元' },
      { id: '1298982', title: '奥特曼传奇英雄2', tags: '动作游戏 · 科幻' },
      { id: '549938', title: '233捏脸模拟器', tags: '动漫 · 二次元' },
      { id: '2717642', title: '+1力量投掷：喂养做宠物（去月球！）', tags: '卡通 · 休闲益智' },
      { id: '607991', title: '蛋仔派对(干物妹小埋联动)', tags: '科幻 · 卡通' },
      { id: '2726684', title: '＋1 毒液进化', tags: '卡通 · 休闲益智' },
      { id: '2313549', title: '植物大战僵尸融合版4.2版（B站up主蓝飘飘fly）', tags: '主播同款 · 策略' },
      { id: '2719281', title: '上课偷吃模拟器', tags: '模拟 · Q版' },
      { id: '503476', title: '米加小镇世界', tags: '模拟 · Q版' },
      { id: '2725278', title: '砸墙越狱模拟器', tags: 'Steam移植 · 模拟' }
    ]
  },
  {
    slug: 'rec', title: '编辑推荐', score: '7.5',
    description: '将童话故事中的角色拖到书页上，组合场景与人物，让故事随着你的选择展开。',
    games: [
      { id: '1141622', title: '彩色世界（Storyteller）', tags: 'Steam移植 · 主播同款' },
      { id: '2448053', title: '植物大战僵尸抽卡版(B站up主喵喵喵豆子)', tags: '编辑推荐 · 模拟' },
      { id: '36213', title: '上帝模拟器', tags: '编辑推荐 · 模拟' },
      { id: '1917365', title: '沙威玛传奇(让我们说中文)', tags: '主播同款 · 编辑推荐' },
      { id: '1175577', title: '谁是你爸爸', tags: '主播同款 · 编辑推荐' },
      { id: '2433412', title: '星露谷物语（mod测试版）', tags: 'Steam移植 · 编辑推荐' },
      { id: '263155', title: '方舟生存进化', tags: '编辑推荐' },
      { id: '2444937', title: '深海迷航', tags: 'Steam移植 · 编辑推荐' },
      { id: '1583020', title: '欢乐钓鱼大师', tags: '编辑推荐 · 写实' },
      { id: '14546', title: 'RFS真实飞行模拟器', tags: '编辑推荐 · 模拟' }
    ]
  },
  {
    slug: 'steam', title: 'Steam移植', score: '9.1',
    description: '打碎墙壁，收集方块换取升级，向牢房外的世界一步步前进。',
    games: [
      { id: '2725278', title: '砸墙越狱模拟器', tags: 'Steam移植 · 模拟' },
      { id: '2725261', title: '粉碎十亿正式版（玩家移植）', tags: 'Steam移植 · 模拟' },
      { id: '2717073', title: '月球清洁工MoonSweepers（玩家移植）', tags: 'Steam移植 · 模拟' },
      { id: '2722676', title: '削土豆模拟器', tags: 'Steam移植 · 主播同款' },
      { id: '1141622', title: '彩色世界（Storyteller）', tags: 'Steam移植 · 主播同款' },
      { id: '2729347', title: '落叶清理模拟器（玩家移植）', tags: 'Steam移植 · 模拟' },
      { id: '2701520', title: '模仿派对Mimic Party(官方移植版)', tags: 'Steam移植 · 休闲' },
      { id: '2715971', title: '机器人角斗场', tags: 'Steam移植 · 动作游戏' },
      { id: '2686782', title: '足球裁判模拟器', tags: 'Steam移植 · 模拟' },
      { id: '2705228', title: '针影裁梦DressMaker（玩家移植）', tags: 'Steam移植 · 独立' }
    ]
  },
  {
    slug: 'moba', title: 'MOBA', score: '7.4',
    description: '和好友组队，在王者峡谷体验 5V5 团队竞技，选择喜欢的英雄并肩作战。',
    games: [
      { id: '5161', title: '王者荣耀', tags: 'MOBA · 竞技' },
      { id: '1011954', title: '王者峡谷5v5', tags: '动作游戏 · MOBA' },
      { id: '2682282', title: '王者荣耀（云游戏）', tags: '云游戏 · 动作游戏' },
      { id: '16754', title: '曙光英雄-宝匣活动即将开启！', tags: '动作游戏 · 国风' },
      { id: '968844', title: '决胜巅峰（周年送8皮）', tags: 'MOBA · 竞技' },
      { id: '536190', title: '野外冲击战', tags: '卡通 · MOBA' },
      { id: '435267', title: '王者精英5V5', tags: '动作游戏 · 卡通' },
      { id: '664254', title: '王者之挑战', tags: '动作游戏 · 写实' },
      { id: '1639194', title: '王者VS联盟', tags: '动漫 · 卡通' },
      { id: '39909', title: '英雄联盟手游', tags: '动作游戏 · 动漫' }
    ]
  }
];


import { renderWorkshopBadge } from './game-card-ui.js';

import { genreGames } from './rank-genres.js';
const cover = game => game.cover || game.icon || `./assets/home-ranks/${game.id}.webp`;
const fullBoard = board => board.url || `https://www.233leyuan.com/top/${board.slug}`;

// 42039:74360, rating / heat in 万. Key by game so the same game on two
// boards keeps its own data. MOBA uses the local 12-02 homepage snapshot.
// Summary copy is condensed for these cards, separate from measured values.
const gameFacts = {
  77793: ['8.7', '7354.6', '在开放的校园场景中自由扮演角色、探索互动'],
  1298982: ['7.8', '327.1', '银河斯特利姆形态登场，体验奥特曼对战'],
  549938: ['8.5', '7671', '捏出属于你的角色'],
  2717642: ['6.4', '70.7', '练力量，投食物，收集动物打造宠物家园'],
  607991: ['8.3', '3931.2', '和萌蛋一起闯关，开启派对'],
  1141622: ['7.5', '176.2', '将童话故事中的角色拖到书页上'],
  2448053: ['8.4', '425.7', '抽取植物卡牌，搭配阵容抵御僵尸'],
  36213: ['7.3', '307.4', '创造一个属于自己的世界'],
  1917365: ['8.9', '1188.4', '制作沙威玛，经营自己的小店'],
  1175577: ['7.5', '531.5', '体验爸爸与宝宝的趣味互动'],
  2725278: ['9.1', '57.6', '砸碎墙壁，寻找通往自由的路'],
  2725261: ['9.2', '6', '在模拟世界中尽情粉碎'],
  2717073: ['7.1', '32.1', '清扫月球表面的灰尘'],
  2722676: ['7.7', '17.7', '体验削土豆的解压乐趣'],
  5161: ['7.4', null, '和好友组队，在王者峡谷体验 5V5 竞技'],
  1011954: ['8.2'], 2682282: ['4.7'], 16754: ['8.4']
};
const genreLinks = [
  ['沙盒', 6854], ['二次元', 6805], ['模拟经营', 6858],
  ['角色扮演', 6862], ['ARPG', 6864]
];
genreLinks.forEach(([title,id],i) => boards.push({
  title, slug:'genre-'+id, games:genreGames[i], url:'https://www.233leyuan.com/game-genres/'+id
}));
const chevron = '<img src="./assets/category-tabs/more-chevron-right.svg" width="16" height="16" alt="">';

function renderRankRow(game, index, board) {
  const [rating, heat, summary] = game.icon ? [game.rating, game.heat, game.summary] : gameFacts[game.id] || [];
  const corner = renderWorkshopBadge(game);
  return `<div class="rank-row">
    <span class="rank-picture"><img src="${cover(game)}" loading="lazy" decoding="async" alt=""><span class="rank-number" aria-hidden="true">0${index + 1}</span>${corner}${game.id === '77793' ? '<span class="rank-recommended">推荐</span>' : ''}</span>
    <div class="rank-row-copy">
      <h4 title="${game.title}">${game.title}</h4>
      <span>${game.tags}</span>
      ${summary ? `<span title="${summary}">${summary}</span>` : ''}
      ${rating ? `<div class="rank-metrics">
        <span class="game-card-rating" aria-label="评分 ${rating} 分"><span class="game-card-star" aria-hidden="true"></span>${rating}</span>
        ${heat ? `<span class="rank-popularity">${game.icon ? heat : heat+'万热度'}</span>` : ''}
      </div>` : ''}
    </div>
  </div>`;
}

function renderRankCard(board) {
  return `<article class="rank-board" id="rank-${board.slug}" aria-label="${board.title}榜">
    <button type="button" class="rank-board-head" aria-label="选中${board.title}榜">
      <span class="rank-choice-copy"><span class="rank-choice-title">${board.title}</span><span class="rank-choice-top">TOP100</span></span>
      <span class="rank-stack" aria-hidden="true">
        ${board.games.slice(0, 3).map(game => `<img src="${game.icon || './assets/home-ranks/'+game.id+'-icon.webp'}" loading="lazy" alt="">`).join('')}
      </span>
    </button>
    ${board.games.slice(0, 5).map((game, index) => renderRankRow(game, index, board)).join('')}
    <a class="rank-all" href="${fullBoard(board)}" target="_blank" rel="noopener" aria-label="查看全部${board.title}榜">查看全部
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </a>
  </article>`;
}

function renderRankLine() {
  return `<div class="rank-desktop">
    <h2><a href="${fullBoard(boards[0])}" target="_blank" rel="noopener" class="u-heading">排行榜${chevron}</a></h2>
    <nav class="rank-tab-bar" aria-label="排行榜分类">
      <div class="rank-tabs">
        ${boards.map((board, index) => `<button type="button" data-rank-index="${index}" aria-controls="rank-${board.slug}" aria-pressed="${index === 0}">${board.title}</button>`).join('')}
        <a href="${fullBoard(boards[0])}" target="_blank" rel="noopener">查看全部</a>
      </div>
      <button type="button" class="rank-edge rank-tabs-prev" aria-label="向左浏览排行榜分类" disabled>${chevron}</button>
      <button type="button" class="rank-edge rank-tabs-next" aria-label="向右浏览排行榜分类" disabled>${chevron}</button>
    </nav>
    <div class="rank-browser">
      <div class="rank-line">${boards.map(renderRankCard).join('')}</div>
      <button type="button" class="rank-edge rank-edge-prev" aria-label="上一组排行榜" disabled>${chevron}</button>
      <button type="button" class="rank-edge rank-edge-next" aria-label="下一组排行榜" disabled>${chevron}</button>
    </div>
  </div>`;
}

export function renderRanks() {
  return `<section id="rankings" data-node-id="42039:74360" class="home-ranks" aria-label="游戏排行榜">
    ${renderRankLine()}
  </section>`;
}

function setupRankCategories(root) {
  const strip = root.querySelector('.rank-tabs');
  const prev = root.querySelector('.rank-tabs-prev');
  const next = root.querySelector('.rank-tabs-next');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function sync() {
    prev.disabled = strip.scrollLeft <= 1;
    next.disabled = strip.scrollWidth - strip.clientWidth - strip.scrollLeft <= 1;
  }
  for (const [direction, button] of [[-1, prev], [1, next]]) {
    button.addEventListener('click', () => {
      strip.scrollBy({ left: direction * (strip.clientWidth - 110), behavior: reduced.matches ? 'instant' : 'smooth' });
    });
  }
  strip.addEventListener('scroll', sync, { passive: true });
  const resize = new ResizeObserver(sync);
  resize.observe(strip);
  resize.observe(strip.lastElementChild);
  document.fonts?.ready.then(sync);
  sync();
}

function setupRankLine(root) {
  const track = root.querySelector('.rank-line');
  const cards = [...track.children];
  const prev = root.querySelector('.rank-edge-prev');
  const next = root.querySelector('.rank-edge-next');
  const tabs = [...root.querySelectorAll('[data-rank-index]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0, visible = 0, first = 0, selected = 0, target = null;

  function sync() {
    if (!step) return;
    const start = Math.max(0, Math.min(cards.length - visible, Math.round(track.scrollLeft / step)));
    const last = start + visible - 1;
    // A tab can select the second/third board on the last page. Preserve that
    // selection while the smooth scroll passes through intermediate boards.
    if (target === null && start !== first) selected = start;
    if (start === target) target = null;
    first = start;
    const focused = document.activeElement;
    prev.disabled = !first;
    next.disabled = last >= cards.length - 1;
    if (focused === next && next.disabled && !prev.disabled) prev.focus({ preventScroll:true });
    if (focused === prev && prev.disabled && !next.disabled) next.focus({ preventScroll:true });
    cards.forEach((card, index) => {
      card.inert = index < start || index > last;
      card.classList.toggle('rank-selected', index === selected);
      card.querySelector('.rank-board-head').setAttribute('aria-pressed', String(index === selected));
    });
    tabs.forEach((btn, index) => btn.setAttribute('aria-pressed', String(index === selected)));
  }

  function goTo(index, instant = false) {
    const start = Math.max(0, Math.min(index, cards.length - visible));
    selected = index;
    target = start;
    track.scrollTo({ left: start * step, behavior: instant || reduced.matches ? 'instant' : 'smooth' });
    sync();
  }

  function measure() {
    if (!track.clientWidth) return;
    visible = Number(getComputedStyle(track).getPropertyValue('--rank-cols')) || 1;
    step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    goTo(selected, true);
  }

  tabs.forEach((btn, index) => btn.addEventListener('click', () => goTo(index)));
  let drag;
  track.addEventListener('dragstart', event => event.preventDefault());
  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.pointerType === 'touch') return;
    drag = {id:event.pointerId, x:event.clientX, left:track.scrollLeft, moved:false};
  });
  track.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || !(event.buttons & 1)) return;
    const dx = drag.x - event.clientX;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      drag.moved = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add('rank-dragging');
    }
    track.scrollLeft = drag.left + dx;
  });
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const {moved,left} = drag;
    drag = null;
    if (!moved) return;
    const delta = track.scrollLeft - left;
    const shift = Math.abs(delta) > Math.min(80,step*.2) ? Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)/step)) : 0;
    track.classList.remove('rank-dragging');
    goTo(Math.max(0,Math.min(cards.length-visible,Math.round(left/step)+shift)));
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) track.addEventListener(name,endDrag);
  cards.forEach((card, index) => card.addEventListener('click', event => {
    if (event.target.closest('.rank-all')) return;
    selected = index;
    target = null;
    sync();
    const tab = tabs[index];
    const strip = tab.parentElement;
    const delta = tab.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    if (delta < 0 || delta + tab.offsetWidth > strip.clientWidth) {
      strip.scrollBy({left:delta - (strip.clientWidth - tab.offsetWidth) / 2, behavior:reduced.matches ? 'instant' : 'smooth'});
    }
  }));
  prev.addEventListener('click', () => goTo(first - 1));
  next.addEventListener('click', () => goTo(first + 1));
  track.addEventListener('scroll', () => {
    if (step && Math.round(track.scrollLeft / step) !== first) sync();
  }, { passive: true });
  for (const event of ['pointerdown', 'wheel']) {
    track.addEventListener(event, () => { target = null; }, { passive: true });
  }
  new ResizeObserver(measure).observe(track);
  measure();
}

export function setupRanks() {
  const root = document.querySelector('.home-ranks');
  setupRankCategories(root);
  setupRankLine(root);
}
