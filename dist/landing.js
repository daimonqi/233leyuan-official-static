export { renderLandingCategories } from './landing-categories.js?v=1216b';
import { landingGames, galleryCard, landingGalleryGeometry } from './landing-gallery.js?v=1214-arc5';
import { setupTunnel } from './landing-tunnel.js?v=1216-hover';
import { renderLandingLight, setupLandingLight } from './landing-light.js';
import { setupLandingCount } from './landing-count.js';
const avatars = ["more/2725450-avatar.jpeg","e19a9714-4126-49ad-af2e-0ea0d85a0f4c.png","f08dc512-0270-43c4-b408-610b36607d45.png","32444288-e1ac-4b27-9a95-c6f116a4b28e.png"];
export function renderLanding() {
  return `<section class="landing" aria-labelledby="landing-title" data-node-id="41108:9679">
    <div class="landing-light-field" aria-hidden="true">${renderLandingLight()}</div>
    <div class="landing-content">
      <div class="landing-copy"><h1 id="landing-title" aria-label="玩游戏 做游戏 都在233乐园"><span>玩游戏 做游戏</span><span class="slogan-line"><span>都在</span><img src="./assets/header/slogan-wordmark.svg" alt="233乐园"></span></h1>
        <div class="landing-community"><span class="landing-avatars">${avatars.map(file=>`<img src="./assets/${file}" alt="" width="28" height="28">`).join('')}</span><span class="landing-community-count"><span>超</span><strong>90,000,000+</strong><span>创作玩家</span></span></div>
      </div>
      <div class="landing-carousel" role="region" aria-roledescription="轮播画廊" aria-label="游戏创作展示，可左右拖拽或使用方向键，空格暂停" tabindex="0"><canvas class="landing-tunnel-canvas" aria-hidden="true"></canvas><div class="landing-gallery-fallback" aria-hidden="true"><div class="landing-stage">
        ${landingGames.map((game,index)=>{const {x,width,height,left,right}=galleryCard(index-3);const k=(left-right)/(width*height);return `<div class="landing-game" style="transform:matrix3d(1,0,0,${k},0,1,0,0,0,0,1,0,${k*width*width/4},0,0,1);inset:auto;left:${960+x-width/2}px;top:${160-height/2}px;width:${width}px;height:${height}px;border-radius:${landingGalleryGeometry.radius}px;overflow:hidden"><img class="landing-game-cover" src="./assets/${game.image}" alt="" draggable="false" style="inset:0;width:100%;height:100%;object-fit:cover" decoding="async"></div>`;}).join('')}
      </div></div><button type="button" class="landing-tunnel-toggle" aria-label="暂停画廊动画" aria-pressed="false" hidden><svg class="tunnel-pause-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9M11 3.5v9"/></svg><svg class="tunnel-play-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3.5 8 4.5-8 4.5z"/></svg></button><span class="landing-tunnel-status i-sr-only" role="status" aria-live="polite"></span></div>
      <div class="landing-tools"><div class="landing-search-actions"><div class="search-box" role="search"><input type="search" placeholder="樱花校园模拟器" aria-label="游戏名称" autocomplete="off"><button class="search-submit icon-slot" type="button" aria-label="搜索游戏" disabled><img class="search-submit-dark" src="./assets/search-ui/submit-dark.svg" alt=""><img class="search-submit-light" src="./assets/search-ui/submit-light.svg" alt=""></button></div><a class="landing-create" href="https://maker.ark.online/" target="_blank" rel="noopener noreferrer"><img src="./assets/6359fb93-f901-4d64-8ff6-406d9997ffc5.svg" alt=""><span class="landing-create-label">创作游戏</span></a></div>
      </div>
    </div>
  </section>`;
}

// Static source-composition fallback remains until covers and the GPU are ready.
export function setupLandingMotion() {
  const viewport=document.querySelector('.landing-carousel');
  if(!viewport) return ()=>{};

  const resize=()=>{
    const width=viewport.clientWidth;
    const scale=Math.max(.43,width/1920);
    viewport.style.setProperty('--arc-scale',String(scale));
    const desktop = matchMedia('(width >= 834px)').matches;
    const compact = matchMedia('(width < 1440px)').matches;
    const unit = compact ? 18.17 + innerWidth * .00246 : Math.min(19.2, Math.max(15, innerWidth / 100));
    const coverHeight = compact ? unit * 6.6 : Math.min(132.48, Math.max(103.6, innerWidth * .069));
    if (desktop) {
      viewport.style.setProperty('--landing-card-zoom', String(unit / 19.2 / scale));
      viewport.style.setProperty('--landing-height-ratio', String(coverHeight / (unit * 6.9)));
    } else {
      viewport.style.removeProperty('--landing-card-zoom');
      viewport.style.removeProperty('--landing-height-ratio');
    }
  };
  const observer=new ResizeObserver(resize); observer.observe(viewport); resize();
  const stopTunnel=setupTunnel(viewport);
  const stopLight=setupLandingLight(viewport.closest('.landing'));
  const stopCount=setupLandingCount(viewport.closest('.landing'));
  return ()=>{observer.disconnect();stopTunnel();stopLight();stopCount();};
}
