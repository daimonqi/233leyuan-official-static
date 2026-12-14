import {dailyData, TODAY, PREVIEW_LIMIT} from './data.js';

const $ = id => document.getElementById(id);
const clamp = (n,a=0,b=1) => Math.min(b,Math.max(a,n));
const dayDate = key => new Date(`${key}T12:00:00`);
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const shiftDate = (key,days) => {const d=dayDate(key);d.setDate(d.getDate()+days);return dateKey(d);};
const escapeHtml = text => String(text||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validDate = key => /^\d{4}-\d{2}-\d{2}$/.test(key||'') && !Number.isNaN(dayDate(key).getTime()) && dateKey(dayDate(key))===key;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const slideDuration = 5000;
let paused = reducedMotion.matches;
let playback;

function updatePlayback() {
  const toggle = $('playToggle');
  toggle.hidden = cards.length < 2;
  toggle.setAttribute('aria-label', paused ? '继续轮播' : '暂停轮播');
  toggle.classList.toggle('is-paused', paused);
  if (paused || document.hidden || !$('calendarPanel').hidden || dragStart) {
    playback?.pause();
  } else {
    playback?.play();
  }
}

function restartPlayback() {
  playback?.cancel();
  playback = null;
  if (cards.length > 1) {
    const fill = $('slideProgress').children[active].firstElementChild;
    playback = fill.animate([{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], {
      duration: slideDuration, fill: 'forwards'
    });
    playback.onfinish = event => {
      if (event.target === playback) selectGame(active + 1, false);
    };
  }
  updatePlayback();
}

$('playToggle').addEventListener('click', () => {
  paused = !paused;
  updatePlayback();
});
document.addEventListener('visibilitychange', updatePlayback);
let selectedDate = new URLSearchParams(location.search).get('date') || TODAY;
if(!validDate(selectedDate)) selectedDate=TODAY;
let active=0, cards=[], poses=[], progress=0, frame=0, dragStart=null, suppressClickUntil=0;
let calendarMonth=dayDate(selectedDate);calendarMonth.setDate(1);
const savedIndices={};
try {Object.assign(savedIndices,JSON.parse(sessionStorage.getItem('daily-game-indices')||'{}'));} catch {}

function sourceUrl(date){return `https://www.233leyuan.com/daily-game/${date.replaceAll('-','')}`;}
function games(){return dailyData[selectedDate]?.games.slice(0,PREVIEW_LIMIT)||[];}
function scrollRange(){return Math.max(1,$('experience').offsetHeight-innerHeight-220);}
function requestFrame(){if(!frame)frame=requestAnimationFrame(animate);}
function animate(){
  frame=0;
  const targetProgress=reducedMotion.matches?1:clamp(scrollY/scrollRange());
  progress += (targetProgress-progress)*(reducedMotion.matches?1:.2);
  if(Math.abs(targetProgress-progress)<.0003)progress=targetProgress;
  const stageWidth = $('stage').clientWidth;
  const scale = Math.min(1, Math.max(.72, stageWidth / 1692), (stageWidth - 84) / 420);
  const edgeInset = Math.max(12, (stageWidth - 1668 * scale) / 2 + 32);
  $('stage').style.setProperty('--arrow-inset', edgeInset + 'px');
  let unsettled=Math.abs(targetProgress-progress)>.0003;
  cards.forEach((card,i)=>{
    let offset=(i-active+cards.length)%cards.length;
    if(offset>Math.floor(cards.length/2))offset-=cards.length;
    const distance=Math.abs(offset),direction=Math.sign(offset);
    const delay=distance===2?.23:0;
    const t=distance===0?1:clamp((progress-delay)/(1-delay));
    const eased=t*t*(3-2*t);
    const offsetX = [0, 387, 699][distance];
    card.dataset.distance = distance;
    const target={x:direction*offsetX*scale*eased, scale,
      opacity:distance===0?1:clamp(t*5)};
    let pose=poses[i];
    if(!pose)poses[i]=pose={...target};
    for(const key of Object.keys(target)){
      const diff=target[key]-pose[key];
      pose[key]+=diff*(reducedMotion.matches?1:.19);
      if(Math.abs(diff)>.03)unsettled=true;else pose[key]=target[key];
    }
    card.style.transform=`translate(-50%,-50%) translateX(${pose.x}px) scale(${pose.scale})`;
    card.style.opacity=pose.opacity;
    // Follow the card's actual position so the mask fades out as it moves inward.
    const edgeFade = clamp((Math.abs(pose.x) / scale - 387) / (699 - 387));
    card.classList.toggle('is-at-edge', edgeFade > 0);
    if (edgeFade > 0) {
      card.style.setProperty('--edge-alpha', String(1 - edgeFade));
      card.style.setProperty('--edge-direction', pose.x < 0 ? 'to right' : 'to left');
    }
    card.style.zIndex=String(distance===0?20:12-distance*3);
    card.style.pointerEvents=pose.opacity>.2?'auto':'none';
    card.tabIndex=pose.opacity>.2 && Math.abs(pose.x)<stageWidth/2+card.offsetWidth*scale/2?0:-1;
    card.setAttribute('aria-hidden',String(pose.opacity<.05));
  });
  $('spreadToggle').textContent=targetProgress>.65?'收起游戏':'展开游戏';
  $('scrollHint').hidden=!cards.length;
  $('scrollHint').lastElementChild.textContent=targetProgress>.85?'点击两侧游戏切换，向上滚动收起':targetProgress>.1?'继续滚动，展开更多游戏':'向下滚动，发现今天的好游戏';
  if(unsettled)requestFrame();
}
function syncActive(announce=true){
  const list=games();
  cards.forEach((card,i)=>{
    card.classList.toggle('is-active',i===active);
    card.setAttribute('aria-label',`${list[i].title}，${i===active?'查看详情':'切换到这款游戏'}`);
  });
  [...$('slideProgress').children].forEach((button,i)=>button.setAttribute('aria-current',String(i===active)));
  restartPlayback();
  $('slideCounter').textContent=list.length?`${active+1} / ${list.length}`:'';
  if(announce&&list.length)$('liveStatus').textContent=`第${active+1}款，共${list.length}款，${list[active].title}`;
  savedIndices[selectedDate]=active;
  try {sessionStorage.setItem('daily-game-indices',JSON.stringify(savedIndices));}catch{}
  requestFrame();
}
function selectGame(index, announce=true){const count=games().length;if(!count)return;active=(index+count)%count;syncActive(announce);}
function renderGames(){
  const list=games();active=clamp(Number(savedIndices[selectedDate])||0,0,Math.max(0,list.length-1));
  $('deck').innerHTML=list.map((g,i)=>`<a class="game-card${i===active?' is-active':''}" href="${g.href}" target="_blank" rel="noopener" data-index="${i}" aria-roledescription="游戏卡片">
    <img class="card-blur" src="${g.cover}" alt="" draggable="false">
    <time class="card-date" datetime="${selectedDate}"><span>${dayDate(selectedDate).getMonth()+1}月</span>${dayDate(selectedDate).getDate()}</time>
    <div class="cover-wrap"><span class="image-fallback">${escapeHtml(g.title)}</span><img class="game-cover" src="${g.cover}" alt="" draggable="false"><img class="preview-icon" src="${g.icon}" alt="" draggable="false"></div>
    <div class="card-title-row"><img class="game-icon" src="${g.icon}" alt="" draggable="false"><div class="game-text"><h2>${escapeHtml(g.title)}</h2><div class="tags">${g.tags.map(escapeHtml).join(' · ')}</div></div></div></a>`).join('');
  cards=[...$('deck').children];poses=[];
  cards.forEach((card,i)=>{
    card.addEventListener('click',e=>{
      if(performance.now()<suppressClickUntil){e.preventDefault();return;}
      if(i!==active){e.preventDefault();selectGame(i);}
    });
    card.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{
      img.style.visibility='hidden';
      if(img.classList.contains('game-cover'))card.classList.add('cover-missing');
      if(img.classList.contains('preview-icon'))card.classList.add('icon-missing');
    },{once:true}));
  });
  $('slideProgress').innerHTML=list.map((g,i)=>`<button aria-label="切换到第${i+1}款：${escapeHtml(g.title)}" aria-current="${i===active}" data-index="${i}"><span></span></button>`).join('');
  $('slideProgress').querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>selectGame(i)));
  $('unavailable').hidden=!!list.length;
  $('emptyLink').href=sourceUrl(selectedDate);
  $('prevGame').disabled=$('nextGame').disabled=list.length<2;
  $('spreadToggle').hidden=!list.length;
  syncActive(false);
}
function renderDates(){
  const date=dayDate(selectedDate);
  $('dateCaption').textContent=new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(date);
  $('monthLabel').textContent=`${date.getMonth()+1}月`;
  const record=dailyData[selectedDate];
  $('daySummary').textContent=record?`当日更新 ${record.total} 款，为你呈现其中 ${Math.min(record.games.length,PREVIEW_LIMIT)} 款。`:'换一个日期，继续发现好游戏。';
  $('totalCount').textContent=record?`${record.total} 款`:'';
  $('allGames').href=$('footerAll').href=sourceUrl(selectedDate);
  $('dateStrip').innerHTML=Array.from({length:5},(_,i)=>shiftDate(selectedDate,i-2)).map(key=>{
    const d=dayDate(key),label=key===TODAY?'今日':new Intl.DateTimeFormat('zh-CN',{weekday:'short'}).format(d);
    return `<button class="date-option" data-date="${key}" aria-label="${d.getMonth()+1}月${d.getDate()}日 ${label}" ${key===selectedDate?'aria-current="date"':''}><strong>${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}</strong><span>${label}</span></button>`;
  }).join('');
  $('dateStrip').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>selectDate(b.dataset.date)));
}
function selectDate(key,push=true){
  if(!validDate(key))return;
  selectedDate=key;calendarMonth=dayDate(key);calendarMonth.setDate(1);
  renderGames();renderDates();closeCalendar(false);
  if(push){const url=new URL(location.href);url.searchParams.set('date',key);history.pushState({},'',url);}
  $('liveStatus').textContent=`已切换到${$('dateCaption').textContent}，${dailyData[key]?`共${dailyData[key].total}款游戏`:'暂时无法获取内容'}`;
}
function renderCalendar(){
  const y=calendarMonth.getFullYear(),m=calendarMonth.getMonth();
  $('calendarTitle').textContent=`${y}年${m+1}月`;
  const first=(new Date(y,m,1).getDay()+6)%7,count=new Date(y,m+1,0).getDate();
  $('calendarGrid').innerHTML='<span></span>'.repeat(first)+Array.from({length:count},(_,i)=>{
    const key=dateKey(new Date(y,m,i+1));
    return `<button data-date="${key}" class="${dailyData[key]?'has-data':''}" aria-label="${m+1}月${i+1}日${dailyData[key]?'，可浏览':''}" aria-pressed="${key===selectedDate}">${i+1}</button>`;
  }).join('');
  $('calendarGrid').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{selectDate(b.dataset.date);$('calendarToggle').focus({preventScroll:true});}));
}
function openCalendar(){renderCalendar();$('calendarPanel').hidden=false;updatePlayback();$('calendarToggle').setAttribute('aria-expanded','true');($('calendarGrid').querySelector('[aria-pressed=true]')||$('calendarGrid').querySelector('button')).focus({preventScroll:true});}
function closeCalendar(restore=true){const open=!$('calendarPanel').hidden;$('calendarPanel').hidden=true;if(open)updatePlayback();$('calendarToggle').setAttribute('aria-expanded','false');if(open&&restore)$('calendarToggle').focus({preventScroll:true});}
$('calendarToggle').addEventListener('click',()=> $('calendarPanel').hidden?openCalendar():closeCalendar());
$('prevMonth').addEventListener('click',()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);renderCalendar();});
$('nextMonth').addEventListener('click',()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);renderCalendar();});
document.addEventListener('pointerdown',e=>{if(!$('calendarPanel').hidden&&!e.target.closest('.date-dock-wrap'))closeCalendar(false);});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeCalendar();
  if(!$('calendarPanel').hidden&&e.key==='Tab'){
    const focusables=[...$('calendarPanel').querySelectorAll('button')];
    if(e.shiftKey&&document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1).focus();}
    else if(!e.shiftKey&&document.activeElement===focusables.at(-1)){e.preventDefault();focusables[0].focus();}
  }
});
$('calendarGrid').addEventListener('keydown',e=>{
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
  if(!delta||!e.target.dataset.date)return;
  e.preventDefault();const key=shiftDate(e.target.dataset.date,delta);calendarMonth=dayDate(key);calendarMonth.setDate(1);renderCalendar();$('calendarGrid').querySelector(`[data-date="${key}"]`)?.focus();
});
for(const id of ['todayButton','calendarToday','backToday'])$(id).addEventListener('click',()=>selectDate(TODAY));
$('prevDate').addEventListener('click',()=>selectDate(shiftDate(selectedDate,-1)));
$('nextDate').addEventListener('click',()=>selectDate(shiftDate(selectedDate,1)));
$('prevGame').addEventListener('click',()=>selectGame(active-1));
$('nextGame').addEventListener('click',()=>selectGame(active+1));
const stage = $('stage');
stage.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || dragStart) return;
  const bounds = stage.getBoundingClientRect();
  const edgeWidth = Math.max(clamp(bounds.width * 0.13, 80, 190), parseFloat(stage.style.getPropertyValue('--arrow-inset')) + 64);
  const x = event.clientX - bounds.left;
  const edge = x < edgeWidth ? 'previous' : x > bounds.width - edgeWidth ? 'next' : '';
  if (stage.dataset.edge !== edge) stage.dataset.edge = edge;
});
stage.addEventListener('pointerleave', () => delete stage.dataset.edge);
$('spreadToggle').addEventListener('click',()=>window.scrollTo({top:progress>.65?0:scrollRange(),behavior:reducedMotion.matches?'instant':'smooth'}));
$('stage').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();selectGame(active+(e.key==='ArrowLeft'?-1:1));}});
$('stage').addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;dragStart={x:e.clientX,y:e.clientY};updatePlayback();});
window.addEventListener('pointerup',e=>{if(!dragStart)return;const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;dragStart=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25){suppressClickUntil=performance.now()+350;selectGame(active+(dx<0?1:-1));}else updatePlayback();});
window.addEventListener('pointercancel',()=>{dragStart=null;updatePlayback();});
$('stage').addEventListener('dragstart',e=>e.preventDefault());
window.addEventListener('scroll',requestFrame,{passive:true});window.addEventListener('resize',requestFrame);reducedMotion.addEventListener('change',requestFrame);
window.addEventListener('popstate',()=>{const date=new URLSearchParams(location.search).get('date');selectDate(validDate(date)?date:TODAY,false);});
renderGames();renderDates();requestFrame();
