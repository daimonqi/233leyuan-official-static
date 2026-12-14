// Updated collection design from Figma 40249:12944, 2026-11-26.
// Reuse the 18 byte-matched covers and exact current Figma shelf SVG exports.
const asset = file => './assets/' + file;
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image = (file, alt = '', cls = '') => '<img src="' + asset(file) + '" alt="' + esc(alt) + '" class="' + cls + '" loading="lazy">';

let previousBoardCleanup;

// A numeric scale works without CSS typed arithmetic or container-query units.
// The board SVGs keep their original root dimensions and only their wrapper scales.
export function setupCollectionBoards() {
  previousBoardCleanup?.();
  const boards = [...document.querySelectorAll('.s-shelf-board')];
  const measured = new WeakMap();
  const updateBoard = board => {
    const width = board.getBoundingClientRect().width;
    if (width > 0 && Math.abs(width - (measured.get(board) ?? -1)) > 0.01) {
      measured.set(board,width);
      board.style.setProperty('--s-board-scale',String(width / 469));
    }
  };
  const updateAll = () => boards.forEach(updateBoard);
  updateAll();
  const observer = typeof ResizeObserver === 'function'
    ? new ResizeObserver(entries => entries.forEach(entry => updateBoard(entry.target)))
    : null;
  boards.forEach(board => observer?.observe(board));
  let mutationObserver;
  if (!observer) {
    window.addEventListener('resize',updateAll,{passive:true});
    if (typeof MutationObserver === 'function') {
      mutationObserver = new MutationObserver(updateAll);
      mutationObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
    }
  }
  let disposed = false;
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    observer?.disconnect();
    mutationObserver?.disconnect();
    window.removeEventListener('resize',updateAll);
    if (previousBoardCleanup === cleanup) previousBoardCleanup = undefined;
  };
  previousBoardCleanup = cleanup;
  return cleanup;
}

function shelfBoard(index,row) {
  const first = index === 0 && row === 0;
  const front = index === 0 ? 'bfd9f75b-fa3e-41bb-9f59-a515254ad0ed.svg' : index === 2 && row === 1 ? '6782e14f-c206-4b1b-9e15-18a5f1048e7e.svg' : '2fefdc52-9557-408b-8f6d-deba32ab7c8b.svg';
  return `<div class="s-shelf-board${first?' s-shelf-board-first':''}" aria-hidden="true"><div class="s-board-track">${first?`<span class="s-board-top-wrapper">${image('6c93139e-9b57-4b4a-a3dc-b77f7da77ba7.svg')}</span>`:''}${image(front, '', 's-board-front')}${row === 0 && index < 2 ? image('1053f9eb-00b0-4995-8b02-e3005c27ac9d.svg', '', 's-board-highlight') : ''}</div></div>`;
}

export function renderCollections() {
  return `<section class="s-collections" id="collections" aria-label="游戏合集" data-node-id="40249:12944">${shelves.map((shelf,index) => `<article class="s-shelf" style="--s-gradient-start:${shelf.color}" data-node-id="${shelf.node}">
    <header class="s-shelf-header"><div class="s-brand" aria-label="233乐园">${image('ae76187c-1015-4042-aeec-58f789fb9945.svg', '', 's-brand-mark')}</div><h2 class="s-heading">${esc(shelf.title)}${image('f92376ea-5fc7-487d-a57d-ccb0cc1c0004.svg')}</h2><p class="s-description">${esc(shelf.description)}</p></header>
    ${[0,1].map(row => `<div class="s-shelf-row"><div class="s-shelf-games">${shelf.images.slice(row*3,row*3+3).map(([id,title,file]) => `<button class="s-shelf-game" type="button" data-preview-action="${esc(title)}" data-game-id="${id}" title="${esc(title)}" aria-label="${esc(title)}">${image(file,title,'s-cover')}</button>`).join('')}</div>${shelfBoard(index,row)}</div>`).join('')}
  </article>`).join('')}</section>`;
}

const shelves = [
  { title:'Steam精选', description:'探索 Steam 佳作，开启更多游戏体验', color:'#f9f9ff', node:'40249:12949', images:[
    ['2605973','黎明杀机','f4ca6321-cd58-4534-8c44-b28ce784c4bd.png'],['2606033','荒野大镖客：救赎2','a5be0cb3-2bf5-42b6-8abd-6ae06e87af5e.png'],['2605989','博德之门3','38e0fad7-706a-4051-b8ef-c3bbb2c0db6e.png'],['2622254','赛博朋克 2077','9195ceaf-fce8-4667-bd62-612707d1b942.png'],['2605809','底特律：化身为人','dd9014ce-2f2a-484e-b8d2-bb707f82aad0.png'],['2469576','艾尔登法环','6b31114f-1322-4d22-9c05-e87568aee1c1.png']
  ]},
  { title:'新游预约', description:'提前关注心仪新游，掌握上线动态', color:'#fff8f6', node:'40452:8110', images:[
    ['2431910','漫画群星：大集结-12月31日上线','c7c59f6f-4722-48a5-9aa2-7bae6ddf00d7.png'],['2074062','异人之下-12月17日上线','f8abd660-c8a0-42c8-87b5-8d00b2dbfbda.png'],['2683446','雾海之下-定档冬季测试','ba58bf5f-ec34-4fc6-8c4b-1e14483e94d6.png'],['2448591','龙岛异兽起源（预约）','d3a98542-9d89-4fd9-809a-9c4c97c0a295.png'],['1073453','无限大-27年1月15日上线（预约）','d0fe8c22-0756-4b70-8a26-15578ec8f55a.png'],['2453627','星布谷地-12月4日公测','5ceea0fb-59b8-45cc-b655-ae5a2da143ad.png']
  ]},
  { title:'最新上新', description:'发现近期上架的新游戏', color:'#ebf1ff', node:'40870:18064', images:[
    ['2632068','幻梦无年-无尽噩梦7','cb50e55c-3174-41fb-977d-71d8540d5587.png'],['964472','饥困荒野-饥荒IP正版手游','f77403bb-9a1d-4aae-848a-184ea6a2a871.png'],['15153','装备仔（安装器）','1052835d-90ef-4457-b49d-fae04856cbfc.png'],['2727461','捣蛋鹅(dalmac自制)','cd22bd1f-4a3e-4862-8636-2fcb5e0ab2bd.png'],['2726001','被诅咒的盒子（幽灵工作室汉化移植）','d32304d7-549b-4454-aaab-02021bddc631.png'],['2725842','Hard Corner: 战术CQB','ca6d7e8f-fda4-46b1-9d71-ff7883c03b6d.png']
  ]}
];

