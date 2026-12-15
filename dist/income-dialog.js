// Figma 43458:58156, weekly snapshot (2026.10.20 16:00:00).
const weekly = [
  [
    "+1力量投掷：喂养做宠物",
    "75,468"
  ],
  [
    "我带过最贪吃的一届",
    "15,071"
  ],
  [
    "把100万枚金币存入银行",
    "9,478"
  ],
  [
    "偷取超能力卡片【二创】",
    "8,946"
  ],
  [
    "meme吃丹修仙（联机版）",
    "8,545"
  ],
  [
    "攀爬偷一颗蛋：养大做宠物",
    "6,704"
  ],
  [
    "包鱼塘抓鱼模拟器",
    "6,247"
  ],
  [
    "偷一个蛋：养大做宠物",
    "5,524"
  ],
  [
    "月球清洁工",
    "5,346"
  ],
  [
    "力量进化：矿坑挖宝",
    "4,084"
  ]
];

export function setupIncomeDialog(button) {
  if (!button) return () => {};
  const dialog = document.createElement('dialog');
  dialog.id = 'creator-income';
  dialog.setAttribute('aria-label','收益榜 · 综合周榜 TOP10');
  dialog.innerHTML = `<div class="income-content">
    <img class="income-hero" src="./assets/workshop-dialog/income-hero.png" alt="收益榜，数据更新时间 2026.10.20 16:00:00">
    <button class="income-close" type="button" aria-label="关闭收益榜" autofocus></button>
    <div class="income-table">
      <div class="income-label"><span>排名</span><span>游戏</span><span>周收益(元)</span></div>
      <ol tabindex="0" aria-label="游戏周收益排名">${weekly.map(([name,amount],i)=>{
        const count = i<7 ? '16.7w人' : '—';
        return `<li><b>${i+1}</b><img src="./assets/workshop-dialog/income-${i+1}.${i<8?"png":"jpg"}" alt="">
          <div><strong>${name}</strong><small><span>周游玩 ${count}</span><span>日均活跃 ${count}</span></small></div>
          <em>${amount}</em></li>`;
      }).join('')}</ol>
    </div></div>`;
  document.body.append(dialog);
  function open(){
    if(dialog.open) return;
    dialog.showModal();
    dialog.querySelector('ol').scrollTop=0;
    button.setAttribute('aria-expanded','true');
  }
  button.addEventListener('click',open);
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>button.setAttribute('aria-expanded','false'));
  return ()=>{
    button.removeEventListener('click',open);
    dialog.close();
    dialog.remove();
  };
}
