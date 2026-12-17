import { initDiscoveryLayout } from './home-discovery-v25.js';
import { initHeaderLayout } from './home-header-v25.js?v=1216c';
import { renderDaily, setupDaily } from './daily.js?v=1216-calendar-free2';
import { renderPosts } from './home-posts.js?v=1207b';
import { renderRanks, setupRanks } from './home-ranks.js?v=1214-r29';
import { renderNewsFooter } from './home-news.js?v=1216-templates';
import { renderLanding, renderLandingCategories, setupLandingMotion } from './landing.js?v=1216-hover';
import { setupLandingCategories } from './landing-categories.js?v=1216b';
import { renderHero, renderPopularCategories, renderDiscovery } from './sections-upper.js?v=1216-more';
import { renderTheme, renderCreators } from './sections-lower.js?v=1216-desc';
import { renderWorkshop, setupCreationSections } from './creation-sections.js?v=arc5';
import { setupNavigation } from './navigation.js?v=1216c';
import { setupLandingControlsMotion } from './landing-controls-motion.js';
import { setupHeroMedia } from './hero-media.js';
import { setupMediaLoading } from './loading.js?v=game-errors3';
import { setupInteractions } from './interactions.js?v=arc3';
import { setupSectionMotion } from './section-motion.js?v=phone2';
import { setupPageScrollbar } from './page-scrollbar.js';
import { setupGameGridMotion } from './game-grid-motion.js?v=phone2';
import { setupCreatorCarousel } from './creator-carousel.js?v=1214-r30-income4';

const section = content => `<div class="home-section">${content}</div>`;
const main = document.querySelector('#main');
const bones = main.querySelector('.home-bones');
if (bones && !location.hash && !scrollY && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const elapsed = bones.getAnimations({subtree:true})[0]?.currentTime || 0;
  bones.style.setProperty('--sweep-delay', -elapsed + 'ms');
  bones.style.animationDelay = Math.max(0, 620 - elapsed) + 'ms';
  bones.classList.add('is-leaving');
  main.before(bones);
  const finish = () => bones.remove();
  bones.addEventListener('animationend', finish, {once:true});
  setTimeout(finish, 1100);
}
main.innerHTML = renderLanding() + section(`<div class="landing-directory" data-node-id="41373:9609">${renderLandingCategories()}${renderPopularCategories()}</div>`) +
  `<div class="c-creation-hub" data-node-id="41927:33563">${renderCreators()}${renderWorkshop()}</div>` + section(`<div class="recommendation" data-node-id="41254:9274"><h2 class="u-heading"><span>为你推荐</span><img src="./assets/de8dd39c-dcc3-4282-b9d8-8665d34c91ce.svg" alt=""><svg class="phone-recommend-arrow" aria-hidden="true" display="none" width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.3333 1.83337L8.5 6.00002L4.3333 10.1667" stroke="#212121" stroke-width="1.2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg></h2>${renderHero()}</div>`) +
  renderDaily() + section(renderTheme('friends')) + renderPosts() + section(renderDiscovery()) +
  section(renderTheme('story')) + section(renderRanks()) + section(renderTheme('brain')) +
  section(renderTheme('create')) + section(renderTheme('relax')) + renderNewsFooter();
setupDaily();
setupRanks();
const headingArrow = document.querySelector('.recommendation .phone-recommend-arrow');
if (headingArrow) document.querySelector('#rankings h2 .u-heading')?.append(headingArrow.cloneNode(true));
const backTop = document.querySelector('.home-back-top');
function updateBackTop() {
  const hidden = window.scrollY < window.innerHeight;
  if (backTop.inert !== hidden) backTop.inert = hidden;
}
window.addEventListener('scroll', updateBackTop, {passive:true});
window.addEventListener('resize', updateBackTop);
updateBackTop();
backTop.addEventListener('click', () => {
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
});
setupNavigation();
initHeaderLayout();
setupLandingControlsMotion();
setupMediaLoading(main);
main.setAttribute('aria-busy', 'false');
setupLandingMotion();
setupHeroMedia();
setupCreationSections();
main.querySelectorAll('#creators .l-leaderboard-card').forEach(card=>card.dataset.creatorSource=card.dataset.nodeId);
setupCreatorCarousel(main);
setupInteractions();
setupLandingCategories();
initDiscoveryLayout();
setupSectionMotion(main);
setupGameGridMotion(main);
setupPageScrollbar();

if (location.hash === '#templates') {
  // Align after the upper carousels have measured their content.
  const alignTemplates = () => requestAnimationFrame(() => {
    if (location.hash === '#templates') document.getElementById('templates')?.scrollIntoView({behavior:'instant'});
  });
  if (document.readyState === 'complete') alignTemplates();
  else window.addEventListener('load', alignTemplates, {once:true});
} else if (['#creators', '#daily', '#player-posts', '#rankings', '#news'].includes(location.hash)) {
  requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
}

// Attach to the existing controls only after the local homepage has rendered.
import('./navigation-adaptive.js?v=1216c');
import('./mobile-hero-carousel.js?v=phone2');
import('./mobile-search-page.js?v=1214-r25');

import { landingGames } from './landing-gallery.js?v=1214-arc5';
const phone = matchMedia('(width < 834px)');
const title = document.querySelector('#landing-title');
const desktopTitle = title.innerHTML;
const landingCopy = title.parentElement;
const brandRow = document.querySelector('.site-header .brand-area');
function updatePhoneTint(){
  header.style.setProperty('--phone-white', Math.max(0, Math.min(1, window.scrollY / 132)));
}
const header = document.querySelector('.site-header');
const tabs = document.createElement('nav');
tabs.className = 'phone-tabs';
tabs.ariaLabel = '首页栏目';
const entries = [
  ['精选','./'],
  ['为你推荐','https://www.233leyuan.com/recommend'],
  ['每日游戏','./daily-game/'],
  ['网游','https://www.233leyuan.com/online-game'],
  ['PC游戏','https://www.233leyuan.com/pc-game'],
  ['云游戏','https://www.233leyuan.com/cloud-gaming'],
  ['Steam','https://www.233leyuan.com/steam'],
  ['EPIC','https://www.233leyuan.com/epic'],

];
for (const [name,href] of entries) {
  const link = document.createElement('a');
  link.textContent = name;
  link.href = href;

  link.draggable = false;
  tabs.append(link);
}
tabs.firstChild.className='active';
tabs.firstChild.setAttribute('aria-current','page');
const gallery = document.createElement('div');
gallery.className='phone-gallery';
const dots=document.createElement('div');
dots.className='phone-dots';
const appLink=document.createElement('button');
appLink.className='phone-open';
appLink.textContent='内打开';
appLink.setAttribute('aria-label','233乐园内打开');
appLink.onclick=()=>header.querySelector('[data-download-platform=app]').click();
const rankEntry=document.querySelector('.l-creator-rank-entry');
const rankHome=rankEntry.parentElement;
const creatorStats=[...document.querySelectorAll('#creators .l-leaderboard-card:not(.creator-carousel-copy)')].slice(0,2).map(card=>[...card.querySelectorAll('dd')]);
const originalStats=creatorStats.map(row=>row.map(el=>el.textContent));
const phoneStats=[['6666','5555','66'],['606','2.5k','7']];
import {defaultGames} from './home-featured-data.js';
const resources=[...document.querySelectorAll('.c-resource-game:not(.c-resource-copy)')].map(card=>{
  const name=card.querySelector('.c-resource-byline span');
  const tags=card.querySelector('.c-resource-tags');
  const game=defaultGames.find(g=>String(g.id)===card.dataset.gameId);
  card.querySelector('.c-resource-art').dataset.tags=tags.textContent;
  return {name,tags,byline:name.textContent,original:tags.textContent,description:game?.description};
});
function mobileData(){
  for(const item of resources){
    item.name.textContent=phone.matches?item.byline.split(' · ')[0]:item.byline;
    item.tags.textContent=item.original;
  }
  creatorStats.forEach((row,i)=>{
    const source=row[0].closest("[data-creator-source]").dataset.creatorSource;
    document.querySelectorAll("#creators [data-creator-source="+CSS.escape(source)+"]").forEach(card=>{
      card.querySelectorAll("dd").forEach((el,j)=>el.textContent=(phone.matches?phoneStats:originalStats)[i][j]);
    });
  });
}
const download=header.querySelector('.header-download-label');
const original=download?.textContent;
function applyPhone(){


  document.querySelectorAll(".daily-date-track button").forEach(b=>{
    if(phone.matches) b.textContent=b.textContent.split(" ")[0];
    else if(b.dataset.fullDate) b.textContent=b.dataset.fullDate;
  });
  mobileData();
  if(phone.matches){
    header.append(tabs);
    title.innerHTML='<span>玩你所想</span><span>创你所玩</span>';
    brandRow.append(title);
    updatePhoneTint();
    window.addEventListener('scroll',updatePhoneTint,{passive:true});
    if(download) download.textContent='下载APP';
    document.body.append(appLink);
    document.querySelector('.c-workshop-heading').append(rankEntry);
    landingCopy.before(gallery,dots);
    if(!gallery.childElementCount){
      // Adjacent copies keep both neighbours visible through a wrap.
      for(const copy of [-1,0,1]) for(const game of landingGames){
        const img=new Image();
        img.src='./assets/'+game.image;
        img.alt=copy ? '' : game.name;
        gallery.append(img);
        if(!copy) dots.append(document.createElement('i'));
      }
    }
    requestAnimationFrame(()=>{
      if(!phone.matches) return;
      gallery.scrollTo({left:(landingGames.length+currentSlide)*stride(),behavior:'instant'});
      syncDots();
    });
  }else if(tabs.isConnected){
    clearTimeout(countdown);
    tabs.remove(); gallery.remove(); dots.remove();
    window.removeEventListener('scroll',updatePhoneTint);
    header.style.removeProperty('--phone-white');
    landingCopy.prepend(title);
    title.innerHTML=desktopTitle;
    appLink.remove();
    rankHome.append(rankEntry);
    if(download) download.textContent=original;
  }
}

const interval=5000;
dots.style.setProperty('--duration',interval+'ms');
let countdown, touching=false, inView=false;
const stride=()=>gallery.children[1].getBoundingClientRect().left-gallery.children[0].getBoundingClientRect().left;
let currentSlide=3;
new ResizeObserver(()=>{
  if(!gallery.isConnected || !gallery.childElementCount || touching) return;
  gallery.scrollTo({left:(landingGames.length+currentSlide)*stride(),behavior:'instant'});
  syncDots();
}).observe(gallery);
function syncDots(){
  clearTimeout(countdown);
  if(!gallery.isConnected || !gallery.childElementCount || touching) return;
  const step=stride();
  const slot=Math.round(gallery.scrollLeft/step);
  const count=landingGames.length;
  const index=slot%count; currentSlide=index;
  // Rebase only at a snapped position, never during a drag or smooth slide.
  if(slot!==count+index && Math.abs(gallery.scrollLeft-slot*step)<2){
    gallery.scrollTo({left:(count+index)*step,behavior:'instant'});
  }
  dots.querySelector('.active')?.classList.remove('active');
  if(!phone.matches || document.hidden || touching || !inView) return;
  void dots.offsetWidth;
  dots.children[index]?.classList.add('active');
  countdown=setTimeout(()=>{
    const next=count+index+1;
    gallery.scrollTo({left:next*stride(),behavior:!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
  },interval);
}
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncDots()}).observe(gallery);
gallery.addEventListener('scroll',()=>{clearTimeout(countdown);countdown=setTimeout(syncDots,100)},{passive:true});
let drag=null;
gallery.ondragstart=()=>false;
gallery.onpointerdown=event=>{
  if(!event.isPrimary || event.button!==0) return;
  touching=true;
  clearTimeout(countdown);
  dots.classList.add('paused');
  // Touch uses native momentum and scroll snapping. Mouse and pen drag directly.
  if(event.pointerType==='touch') return;
  gallery.setPointerCapture(event.pointerId);
  drag={id:event.pointerId,x:event.clientX,left:gallery.scrollLeft};
  gallery.classList.add('dragging');
};
gallery.onpointermove=event=>{
  if(drag?.id===event.pointerId) gallery.scrollLeft=drag.left+drag.x-event.clientX;
};
function releaseGallery(event){
  if(!touching || !event.isPrimary || (drag && drag.id!==event.pointerId)) return;
  touching=false;
  dots.classList.remove('paused');
  if(drag){
    const step=stride();
    const delta=drag.x-event.clientX;
    const start=Math.round(drag.left/step);
    const target=event.type==='pointercancel'||Math.abs(delta)<step*.15?start:start+Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)/step));
    drag=null;
    gallery.classList.remove('dragging');
    gallery.scrollTo({left:target*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  syncDots();
}
for(const name of ['pointerup','pointercancel','lostpointercapture']) gallery.addEventListener(name,releaseGallery);
document.addEventListener('visibilitychange',syncDots);
phone.addEventListener('change',applyPhone);
applyPhone();





const profileLabel = document.querySelector('#main-nav [aria-label="为你推荐"] .nav-label');
if (profileLabel) {
  const desktopLabel = profileLabel.textContent;
  profileLabel.id = 'responsive-nav-label';
  profileLabel.closest('button').setAttribute('aria-labelledby', profileLabel.id);
  const syncLabel = () => { profileLabel.textContent = phone.matches ? '我的' : desktopLabel; };
  phone.addEventListener('change', syncLabel);
  syncLabel();
}

// Mobile footer uses the same destinations and contact data as desktop.
const siteFooter = document.querySelector('.home-footer');
function mountPhoneFooter() {
  const old = siteFooter.querySelector('.phone-info');
  if (!phone.matches) { old?.remove(); return; }
  if (old) return;
  const panel = document.createElement('div');
  panel.className = 'phone-info';
  const copy = sel => [...siteFooter.querySelectorAll(sel)].map(node=>node.cloneNode(true));
  function line(name,...items) {
    const el=document.createElement('div');
    el.className=name;
    el.append(...items);
    panel.append(el);
  }
  const links = copy('.hf-official a');
  line('phone-links',...[0,1,3,6,5,4,2,7,8].map(i=>links[i]));
  const [age,contact]=copy('.hf-contact span');
  line('phone-age',age,' ',links[9]);
  line('phone-path',...copy('.hf-path a:first-child'),'/当前位置');
  line('phone-contact',contact,' ',siteFooter.querySelector('.hf-records p:last-child').textContent);
  line('phone-advice',copy('.hf-advice span').map(n=>n.textContent).join(' ').split(/\s+/).join(' | '));
  line('phone-records',...copy('.hf-records a'));
  line('phone-copyright',...copy('.hf-records p span').reverse().map(n=>n.textContent+' '));
  for(const group of siteFooter.querySelectorAll('.hf-links')){
    const parts=[...group.querySelectorAll('a')].flatMap((a,i)=>i?[' | ',a.cloneNode(true)]:[a.cloneNode(true)]);
    line('phone-directory',group.getAttribute('aria-label')+'： ',...parts);
  }
  siteFooter.append(panel);
}
phone.addEventListener('change',mountPhoneFooter);
mountPhoneFooter();

import {workshopCards as creationGames} from './workshop-data.js';
// Mobile creation shelf and template preview.
const popularGrid = document.querySelector('#landing-game-grid');
function syncCreationCard(){
  popularGrid.querySelector('.phone-games-more')?.remove();
  if(phone.matches){
    const source=popularGrid.closest('#popular-categories').querySelector('.landing-games-more');
    const link=source.cloneNode(true);
    link.className='phone-games-more';
    const label=document.createElement('span');
    label.textContent='\u67e5\u770b\u66f4\u591a';
    link.firstChild.replaceWith(label);
    popularGrid.append(link);
  }
  const card=popularGrid.querySelector('.u-popular-card');
  if(!card)return;
  const existing=card.querySelector('.phone-create-now');
  const enabled=phone.matches && popularGrid.closest('[data-active-category]')?.dataset.activeCategory==='233创作';
  const second=popularGrid.querySelectorAll('.u-popular-card')[1];
  const intro=second?.querySelector('.u-popular-copy p');
  const tags=creationGames.find(game=>game.id===second?.dataset.gameId)?.tags;
  if(intro && tags){
    intro.dataset.description ??= intro.textContent;
    intro.textContent=enabled ? tags : intro.dataset.description;
  }
  if(!enabled){existing?.remove();return;}
  if(existing)return;
  const action=document.createElement('span');
  action.className='phone-create-now';
  action.textContent='立即创作';
  action.tabIndex=0;
  action.setAttribute('role','link');
  card.querySelector('.u-popular-copy').append(action);
}
function openCreation(event){
  if(!event.target.closest('.phone-create-now'))return;
  if(event.type==='keydown' && event.key!=='Enter')return;
  event.stopPropagation();
  event.preventDefault();
  window.open('https://maker.ark.online/','_blank','noopener,noreferrer');
}
popularGrid.addEventListener('click',openCreation,true);
popularGrid.addEventListener('keydown',openCreation,true);
document.addEventListener('landing-games-changed',syncCreationCard);
phone.addEventListener('change',syncCreationCard);
syncCreationCard();

function installTemplateCarousel(){
  const root=document.querySelector('#templates .tpl-show');
  const deck=root.querySelector('.tpl-deck');
  const cards=[...deck.children], dots=[...root.querySelectorAll('.daily-dots button')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0, timer, visible=false, down=null, dragged=false;
  function sync(){
    if(!visible || document.hidden || motion.matches || down || (!phone.matches && root.matches(':hover')) || root.querySelector(':focus-visible')) timer.pause();
    else timer.play();
  }
  function select(index){
    active=(index+cards.length)%cards.length;
    cards.forEach((card,i)=>{
      const slot=(i-active+cards.length+1)%cards.length-1;
      card.dataset.slot=slot;
      card.tabIndex=Math.abs(slot)>1?-1:0;
      card.setAttribute('aria-pressed',String(slot===0));
      dots[i].setAttribute('aria-current',String(slot===0));
    });
    root.querySelector('strong').textContent=cards[active].getAttribute('aria-label');
    timer?.cancel();
    timer=dots[active].firstElementChild.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:5000,fill:'both'});
    timer.onfinish=()=>select(active+1);
    sync();
  }
  root.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    select(active+(e.key==='ArrowRight'?1:-1));
    dots[active].focus({preventScroll:true});
  };
  deck.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    dragged=false;
    down=e;
    e.target.setPointerCapture(e.pointerId);
    sync();
  };
  deck.onlostpointercapture=deck.onpointercancel=deck.onpointerup=e=>{
    if(!down || down.pointerId!==e.pointerId)return;
    const dx=down.clientX-e.clientX;
    down=null;
    dragged=Math.abs(dx)>8;
    if(e.type==='pointerup' && Math.abs(dx)>32)select(active+Math.sign(dx));
    else sync();
  };
  // The phone composition repeats the rear artwork on both sides.
  const rear=cards[2].cloneNode(true);
  const rearDot=dots[2].cloneNode(true);
  function syncDeck(){
    if(phone.matches && !rear.isConnected){
      cards.splice(3,0,rear);
      dots.splice(3,0,rearDot);
      deck.insertBefore(rear,cards[4]);
      dots[4].before(rearDot);
    }else if(!phone.matches && rear.isConnected){
      cards.splice(3,1);
      dots.splice(3,1);
      rear.remove();
      rearDot.remove();
    }
    cards.forEach((card,i)=>{
      card.onclick=e=>{
        if(dragged && e.detail)return;
        if(i===active)root.querySelector('.tpl-info a').click();
        else select(i);
      };
      dots[i].onclick=()=>select(i);
      dots[i].style.order=phone.matches?(i+2)%5:0;
    });
    select(0);
  }
  phone.addEventListener('change',syncDeck);
  syncDeck();
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(root);
  for(const type of ['mouseenter','mouseleave','focusin','focusout'])root.addEventListener(type,()=>requestAnimationFrame(sync));
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
}
installTemplateCarousel();

// Keep the two floating controls together while browsing the mobile feed.
function installPhoneNavMotion() {
  const rail = document.querySelector('.navigation-rail');
  if (!rail) return;
  const body = document.body;
  const controls = [rail, appLink];
  let anchor = 0;
  let hidden = false;
  let idleTimer;
  function showNav(hide) {
    if (!hide) clearTimeout(idleTimer);
    if (hidden === hide) return;
    hidden = hide;
    body.classList.toggle('phone-nav-away', hide);
    rail.inert = hide;
  }
  function scrollNav() {
    const y = Math.max(0, window.scrollY);
    const end = document.documentElement.scrollHeight - window.innerHeight;
    if (y <= 64 || y >= end - 2 || body.matches('.mobile-search-open,:has(dialog[open])') ||
        controls.some(el => el.matches(':focus-visible') || el.querySelector(':focus-visible'))) {
      anchor = y;
      showNav(false);
      return;
    }
    if (hidden) anchor = Math.max(anchor, y);
    else anchor = Math.min(anchor, y);
    if ((!hidden && y - anchor >= 32) || (hidden && anchor - y >= 12)) {
      showNav(!hidden);
      anchor = y;
    }
    if (hidden) {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(reveal, 600);
    }
  }
  function reveal() {
    anchor = Math.max(0, window.scrollY);
    showNav(false);
  }
  function keyboard(event) {
    if (event.key === 'Tab') reveal();
  }
  function sync() {
    reveal();
    const listen = phone.matches ? 'addEventListener' : 'removeEventListener';
    window[listen]('scroll', scrollNav, {passive:true});
    window[listen]('keydown', keyboard);
    window[listen]('pageshow', reveal);
  }
  phone.addEventListener('change', sync);
  sync();
}
installPhoneNavMotion();
