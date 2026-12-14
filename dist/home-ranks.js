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

import { rankBadge } from './rank-badges.js?v=1208-native-badges';
import { renderWorkshopBadge } from './game-card-ui.js';

const cover = game => `./assets/home-ranks/${game.id}.webp`;
const detail = game => `https://www.233leyuan.com/game-detail/${game.id}`;
const fullBoard = board => `https://www.233leyuan.com/top/${board.slug}`;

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
// The local catalog contains genre links, not TOP100 snapshots, for these
// entries. Keep the actual destinations instead of inventing rankings.
const genreLinks = [
  ['沙盒', 6854], ['二次元', 6805], ['模拟经营', 6858],
  ['角色扮演', 6862], ['ARPG', 6864], ['冒险游戏', 6814]
];
const chevron = '<img src="./assets/category-tabs/more-chevron-right.svg" width="16" height="16" alt="">';

function renderRankRow(game, index, board) {
  const [rating, heat, summary] = gameFacts[game.id] || [];
  // Each inline badge has its own gradients and clipping path.
  const badge = rankBadge(index + 1).replace(/rank-(\d+)-/g, `rank-${board.slug}-$1-`);
  const corner = renderWorkshopBadge(game);
  return `<a class="rank-row" href="${detail(game)}" target="_blank" rel="noopener" aria-label="第${index + 1}名 ${game.title}">
    <span class="rank-picture"><img src="${cover(game)}" loading="lazy" decoding="async" alt="">${badge}${corner}</span>
    <div class="rank-row-copy">
      <h4 title="${game.title}">${game.title}</h4>
      <span>${game.tags}</span>
      ${summary ? `<span title="${summary}">${summary}</span>` : ''}
      ${rating ? `<div class="rank-metrics">
        <span class="game-card-rating" aria-label="评分 ${rating} 分"><span class="game-card-star" aria-hidden="true"></span>${rating}</span>
        ${heat ? `<span class="rank-popularity">${heat}万热度</span>` : ''}
      </div>` : ''}
    </div>
  </a>`;
}

function renderRankCard(board) {
  return `<article class="rank-board" id="rank-${board.slug}" aria-label="${board.title}榜">
    <a class="rank-board-head" href="${fullBoard(board)}" target="_blank" rel="noopener">
      <h3 class="rank-choice-copy"><span class="rank-choice-title">${board.title}</span><span class="rank-choice-top">TOP100</span></h3>
      <span class="rank-stack" aria-hidden="true">
        ${board.games.slice(0, 3).map(game => `<img src="./assets/home-ranks/${game.id}-icon.webp" loading="lazy" alt="">`).join('')}
      </span>
    </a>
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
        ${boards.map((board, index) => `<button type="button" data-rank-index="${index}" aria-controls="rank-${board.slug}" aria-pressed="${index === 0}">${index === 0 ? '<span class="rank-flame" aria-hidden="true"></span>' : ''}${board.title}</button>`).join('')}
        ${genreLinks.map(([name, id]) => `<a href="https://www.233leyuan.com/game-genres/${id}" target="_blank" rel="noopener">${name}</a>`).join('')}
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

function renderBoard(board) {
  const [winner, ...others] = board.games;
  return `
    <div class="rank-viewport" aria-label="${board.title}榜，通过两侧按钮查看前 ${board.games.length} 名">
    <div class="rank-track">
    <a class="rank-feature" href="${detail(winner)}" target="_blank" rel="noopener" style="--rank-art:url('${cover(winner)}')">
      <div class="rank-picture"><img src="${cover(winner)}" loading="lazy" alt="">${rankBadge(1)}</div>
      <div class="rank-score"><span class="rank-stars" aria-hidden="true">${'<img src="./assets/home-ranks/score-star.svg" alt="">'.repeat(5)}</span><span class="rank-score-value">${board.score}</span><small>${winner.tags}</small></div>
      <h3>${winner.title}</h3>
      <p>${board.description}</p>
    </a>
    <div class="rank-scroll">
      ${others.map((game, index) => `
        <a href="${detail(game)}" target="_blank" rel="noopener">
          <div class="rank-picture"><img src="${cover(game)}" loading="lazy" alt="">${rankBadge(index + 2)}</div>
          <div class="rank-info"><h3>${game.title}</h3><p>${game.tags.split(' · ').map(tag => `<span>${tag}</span>`).join('')}</p></div>
        </a>`).join('')}
    </div></div></div>
    <button class="rank-nav rank-prev" type="button" aria-label="向前查看排行榜" disabled><img src="./assets/category-tabs/more-chevron-right.svg" alt=""></button>
    <button class="rank-nav rank-next" type="button" aria-label="向后查看排行榜"><img src="./assets/category-tabs/more-chevron-right.svg" alt=""></button>
    <a class="rank-view-all" href="https://www.233leyuan.com/top/${board.slug}" target="_blank" rel="noopener">查看全部 <img src="./assets/category-tabs/more-chevron-right.svg" alt=""></a>`;
}

export function renderRanks() {
  return `<section id="rankings" data-node-id="42039:74360" class="home-ranks" aria-label="游戏排行榜">
    ${renderRankLine()}
    <div class="rank-mobile" data-node-id="42868:119159">
    <div class="rank-choices">
      ${boards.map((board, index) => `
        <div class="rank-choice">
          <button type="button" data-board="${index}" aria-pressed="${index === 0}" aria-controls="rank-panel">
            <span class="rank-choice-copy"><span class="rank-choice-title">${board.title}</span><span class="rank-choice-top">TOP100</span></span>
            <span class="rank-stack" aria-hidden="true">
              ${board.games.slice(0, 3).map(game => `<img src="./assets/home-ranks/${game.id}-icon.webp" loading="lazy" alt="">`).join('')}
            </span>
          </button>
          <a href="https://www.233leyuan.com/top/${board.slug}" target="_blank" rel="noopener" aria-label="查看全部${board.title}榜"><span>查看全部</span>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </a>
        </div>`).join('')}
    </div>
    <div id="rank-panel">${renderBoard(boards[0])}</div>
    </div>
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
      card.classList.toggle('rank-selected', index === selected && selected !== first);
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
  const panel = root.querySelector('#rank-panel');
  const choices = root.querySelectorAll('[data-board]');
  const clearEdgeHover = () => panel.classList.remove('rank-hover-prev', 'rank-hover-next');
  panel.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const bounds = panel.querySelector('.rank-viewport').getBoundingClientRect();
    const edge = Math.min(183, Math.max(64, root.clientWidth * .12));
    const prevRight = panel.querySelector('.rank-prev')?.getBoundingClientRect().right ?? bounds.left;
    const leftHotEnd = Math.max(bounds.left + edge, prevRight);
    const withinRows = event.clientY >= bounds.top && event.clientY < bounds.bottom;
    panel.classList.toggle('rank-hover-prev', withinRows && event.clientX <= leftHotEnd);
    panel.classList.toggle('rank-hover-next', withinRows && event.clientX > bounds.right - edge);
  });
  panel.addEventListener('pointerleave', clearEdgeHover);
  function watchScroll() {
    const list = panel.querySelector('.rank-viewport');
    const prev = panel.querySelector('.rank-prev');
    const next = panel.querySelector('.rank-next');
    const gameLinks = list.querySelectorAll('a');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const end = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
      panel.classList.toggle('rank-first', list.scrollLeft < 2);
      panel.classList.toggle('rank-last', end);
      prev.disabled = list.scrollLeft < 2;
      next.disabled = end;
      const viewport = list.getBoundingClientRect();
      gameLinks.forEach(link => {
        const card = link.getBoundingClientRect();
        link.tabIndex = card.left >= viewport.left - 1 && card.right <= viewport.right + 1 ? 0 : -1;
      });
    };
    const move = direction => {
      const end = list.scrollWidth - list.clientWidth;
      const step = list.clientWidth * .6;
      const remaining = direction > 0 ? end - list.scrollLeft : list.scrollLeft;
      const distance = remaining <= step * 1.1 ? remaining : step;
      list.scrollBy({ left: direction * distance, behavior: reduced.matches ? 'instant' : 'smooth' });
    };
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    list.addEventListener('scroll', update, { passive: true });
    list.addEventListener('dragstart', event => event.preventDefault());
    const resize = new ResizeObserver(update);
    resize.observe(list);
    list.cleanup = () => resize.disconnect();
    update();
  }
  watchScroll();
  choices.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    choices.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    panel.querySelector('.rank-viewport')?.cleanup?.();
    clearEdgeHover();
    panel.innerHTML = renderBoard(boards[button.dataset.board]);
    watchScroll();
  }));
}

