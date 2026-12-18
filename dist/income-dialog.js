// Figma 43786:22135, weekly snapshot (2026.10.20 16:00:00).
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

function setupSheet(dialog) {
  const mobile = matchMedia('(width < 834px)');
  const content = dialog.querySelector('.income-content');
  let drag;
  function settle(expanded) {
    drag = null;
    dialog.classList.toggle('is-expanded', expanded);
    dialog.classList.remove('is-dragging');
    dialog.style.removeProperty('--drag-height');
    if (!expanded) content.scrollTop = 0;
  }
  content.addEventListener('pointerdown', e => {
    if (!mobile.matches || !e.isPrimary || e.button !== 0 || content.scrollTop > 0) return;
    const expanded = dialog.classList.contains('is-expanded');
    if (expanded && e.pointerType !== 'mouse' && !e.target.closest('.income-drag-zone')) return;
    const max = parseFloat(getComputedStyle(dialog).maxHeight);
    drag = {id:e.pointerId, y:e.clientY, start:dialog.offsetHeight, max,
      min:Math.min(max, window.innerHeight * .75), expanded};
    content.setPointerCapture(e.pointerId);
  });
  content.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dy = drag.y - e.clientY;
    if (Math.abs(dy) < 3 && !drag.moved) return;
    drag.moved = true;
    dialog.classList.add('is-dragging');
    const height = Math.max(drag.min, Math.min(drag.max, drag.start + dy));
    dialog.style.setProperty('--drag-height', height + 'px');
  });
  content.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const dy = drag.y - e.clientY;
    const threshold = Math.min(32, (drag.max - drag.min) / 3);
    settle(Math.abs(dy) > threshold ? dy > 0 : drag.expanded);
  });
  content.addEventListener('lostpointercapture', e => {
    if (drag?.id === e.pointerId) settle(drag.expanded);
  });
  content.addEventListener('wheel', e => {
    if (!mobile.matches || dialog.classList.contains('is-expanded') || e.deltaY <= 0 || e.ctrlKey) return;
    e.preventDefault();
    settle(true);
  }, {passive:false});
  dialog.addEventListener('keydown', e => {
    if (mobile.matches && ['ArrowDown','PageDown','End',' '].includes(e.key) && e.target.tagName !== 'BUTTON') settle(true);
  });
  const reset = () => settle(false);
  mobile.addEventListener('change', reset);
  dialog.addEventListener('close', reset);
  return () => mobile.removeEventListener('change', reset);
}

export function setupIncomeDialog(button) {
  if (!button) return () => {};
  const dialog = document.createElement('dialog');
  dialog.id = 'creator-income';
  dialog.setAttribute('aria-label','收益榜 · 综合周榜 TOP10');
  dialog.innerHTML = `<div class="income-content"><div class="income-drag-zone" aria-hidden="true"></div>
    <img class="income-hero" src="./assets/workshop-dialog/income-hero.png" alt="收益榜，数据更新时间 2026.10.20 16:00:00">
    <div class="income-table">
      <div class="income-label"><span>排名</span><span>游戏</span><span>周收益(元)</span></div>
      <ol tabindex="0" aria-label="游戏周收益排名">${weekly.map(([name,amount],i)=>{
        const count = i<7 ? '16.7w人' : '—';
        return `<li><b>${i+1}</b><img src="./assets/workshop-dialog/income-${i+1}.${i<8?"png":"jpg"}" alt="">
          <div><strong>${name}</strong><small><span>周游玩 ${count}</span><span>日均活跃 ${count}</span></small></div>
          <em>${amount}</em></li>`;
      }).join('')}</ol><div class="income-hint" aria-hidden="true">向下滑动查看更多</div>
    </div></div>
    <button class="income-close" type="button" aria-label="关闭收益榜" autofocus><span></span></button>`;
  document.body.append(dialog);
  const disposeSheet = setupSheet(dialog);
  const list = dialog.querySelector('ol');
  function updateHint(){
    list.nextElementSibling.hidden = list.scrollTop > 0 || list.scrollHeight <= list.clientHeight;
  }
  list.addEventListener('scroll',updateHint,{passive:true});
  const observer = new ResizeObserver(updateHint);
  observer.observe(list);
  function open(){
    if(dialog.open) return;
    dialog.classList.remove("is-closing"); dialog.showModal();
    dialog.querySelector('.income-content').scrollTop=0; list.scrollTop=0; updateHint();
    button.setAttribute('aria-expanded','true');
  }
  button.addEventListener('click',open);
  function dismiss(){
    if(dialog.classList.contains('is-closing')) return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return dialog.close();
    dialog.classList.add('is-closing');
    const exit = dialog.getAnimations().find(a => ['income-out', 'income-sheet-out'].includes(a.animationName));
    if(!exit) return dialog.close();
    exit.finished.then(()=>dialog.close(),()=>{ if(dialog.open) dialog.close() });
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  dialog.querySelector('button').onclick=dismiss;
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
  dialog.addEventListener('close',()=>button.setAttribute('aria-expanded','false'));
  return ()=>{
    button.removeEventListener('click',open);
    dialog.close();
    disposeSheet(); observer.disconnect(); dialog.remove();
  };
}
