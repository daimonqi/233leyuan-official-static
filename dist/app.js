import { initDiscoveryLayout } from './home-discovery-v25.js';
import { initHeaderLayout } from './home-header-v25.js?v=1216c';
import { renderDaily, setupDaily } from './daily.js?v=1214-toast-phone7-preview-income2';
import { renderPosts } from './home-posts.js?v=1207b';
import { renderRanks, setupRanks } from './home-ranks.js?v=1214-r29';
import { renderNewsFooter } from './home-news.js?v=1214-r25-fallback';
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
  `<div class="c-creation-hub" data-node-id="41927:33563">${renderCreators()}${renderWorkshop()}</div>` + section(`<div class="recommendation" data-node-id="41254:9274"><h2 class="u-heading"><span>为你推荐</span><img src="./assets/de8dd39c-dcc3-4282-b9d8-8665d34c91ce.svg" alt=""></h2>${renderHero()}</div>`) +
  renderDaily() + section(renderTheme('friends')) + renderPosts() + section(renderDiscovery()) +
  section(renderTheme('story')) + section(renderRanks()) + section(renderTheme('brain')) +
  section(renderTheme('create')) + section(renderTheme('relax')) + renderNewsFooter();
setupDaily();
setupRanks();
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
const header = document.querySelector('.site-header');
const tabs = document.createElement('nav');
tabs.className = 'phone-tabs';
tabs.ariaLabel = '首页栏目';
const entries = [['精选','main'],['创作者中心','creators'],['每日游戏','daily'],['网游'],['PC 游戏'],['云游戏'],['Steam'],['EPIC'],['游戏预告']];
for (const [name,id] of entries) {
  const button = document.createElement('button');
  button.textContent = name;
  button.onclick = () => {
    if (!id) return document.querySelector('#main-nav [aria-label="'+name+'"]')?.click();
    if (id==='main') window.scrollTo({top:0});
    else document.getElementById(id).scrollIntoView();
    tabs.querySelector('.active')?.classList.remove('active');
    button.classList.add('active');
  };
  tabs.append(button);
}
tabs.firstChild.className='active';
const gallery = document.createElement('div');
gallery.className='phone-gallery';
const dots=document.createElement('div');
dots.className='phone-dots';
const appLink=document.createElement('button');
appLink.className='phone-open';
appLink.textContent='打开';
appLink.setAttribute('aria-label','打开233乐园');
appLink.onclick=()=>header.querySelector('[data-download-platform=app]').click();
const rankEntry=document.querySelector('.l-creator-rank-entry');
const rankHome=rankEntry.parentElement;
const templateLink=document.querySelector('.c-footer-actions a');
const templateUrl=templateLink.href;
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
    item.tags.textContent=phone.matches && item.description?item.description:item.original;
  }
  creatorStats.forEach((row,i)=>{
    const source=row[0].closest("[data-creator-source]").dataset.creatorSource;
    document.querySelectorAll("#creators [data-creator-source="+CSS.escape(source)+"]").forEach(card=>{
      card.querySelectorAll("dd").forEach((el,j)=>el.textContent=(phone.matches?phoneStats:originalStats)[i][j]);
    });
  });
  templateLink.textContent=phone.matches?'创作游戏':'使用模板';
  templateLink.href=phone.matches?'https://maker.ark.online/':templateUrl;
}
const download=header.querySelector('.header-download-label');
const original=download?.textContent;
function applyPhone(){
  const all=document.querySelector(".daily-all");
  all.textContent=phone.matches?"所有":"查看所有";
  document.querySelectorAll(".daily-date-track button").forEach(b=>{
    if(phone.matches) b.textContent=b.textContent.split(" ")[0];
    else if(b.dataset.fullDate) b.textContent=b.dataset.fullDate;
  });
  mobileData();
  if(phone.matches){
    header.append(tabs);
    title.textContent='玩你所想 创你所玩';
    if(download) download.textContent='下载客户端';
    document.body.append(appLink);
    document.querySelector('.c-workshop-heading').append(rankEntry);
    document.querySelector('.landing-copy').after(gallery,dots);
    if(!gallery.childElementCount) for(const game of landingGames){
      const img=new Image();
      img.src='./assets/'+game.image;
      img.alt=game.name;
      gallery.append(img);
      dots.append(document.createElement('i'));
    }
    requestAnimationFrame(()=>{if(phone.matches){gallery.scrollTo({left:3*(gallery.children[0].offsetWidth+8),behavior:"instant"});syncDots()}});
  }else if(tabs.isConnected){
    clearTimeout(countdown);
    tabs.remove(); gallery.remove(); dots.remove();
    title.innerHTML=desktopTitle;
    appLink.remove();
    rankHome.append(rankEntry);
    if(download) download.textContent=original;
  }
}

const interval=5000;
dots.style.setProperty('--duration',interval+'ms');
let countdown, touching=false, inView=false;
const stride=()=>gallery.children[0].getBoundingClientRect().width+8;
function syncDots(){
  clearTimeout(countdown);
  if(!gallery.childElementCount) return;
  const index=Math.round(gallery.scrollLeft/stride());
  dots.querySelector('.active')?.classList.remove('active');
  if(!phone.matches || document.hidden || touching || !inView) return;
  void dots.offsetWidth;
  dots.children[index]?.classList.add('active');
  countdown=setTimeout(()=>{
    const next=(index+1)%gallery.children.length;
    gallery.scrollTo({left:next*stride(),behavior:next && !matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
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





// The mobile layout shows six cards initially in both two-column collections.
const friendsMore = document.querySelector('#friends .l-more-row');
const worksMore = friendsMore.cloneNode(true);
const worksButton = worksMore.querySelector('button');
worksButton.removeAttribute('data-more-section');
worksButton.setAttribute('aria-controls','works-grid');
worksButton.setAttribute('aria-label','查看更多创作者作品');
worksButton.disabled=false;
worksMore.hidden=false;
worksButton.onclick=()=>{
  document.querySelector('#works-grid').classList.add('phone-expanded');
  worksMore.remove();
};
function placeWorksMore(){
  if(phone.matches && !document.querySelector('#works-grid').classList.contains('phone-expanded')){
    document.querySelector('#discovery').append(worksMore);
  }else worksMore.remove();
}
friendsMore.querySelector('button').addEventListener('click',event=>{
  const grid=document.querySelector('#friends-game-grid');
  if(!phone.matches || grid.classList.contains('phone-expanded'))return;
  event.stopImmediatePropagation();
  grid.classList.add('phone-expanded');
  event.currentTarget.setAttribute('aria-expanded','true');
},true);
phone.addEventListener('change',placeWorksMore);
placeWorksMore();

const profileLabel = document.querySelector('#main-nav [aria-label="为你推荐"] .nav-label');
if (profileLabel) {
  const desktopLabel = profileLabel.textContent;
  profileLabel.id = 'responsive-nav-label';
  profileLabel.closest('button').setAttribute('aria-labelledby', profileLabel.id);
  const syncLabel = () => { profileLabel.textContent = phone.matches ? '我的' : desktopLabel; };
  phone.addEventListener('change', syncLabel);
  syncLabel();
}
