// Figma v18 creation modules. Existing local interactions remain; no AI backend is implied.
import { setupAICreationMotion } from './ai-creation-motion.js';
import { renderWorkshopBadge } from './game-card-ui.js';
import { workshopCards } from './workshop-data.js';
import { setupWorkshopMedia } from './workshop-media.js?v=phone5';
const asset = file => `./assets/${file}`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const picture = (file, className = '', alt = '') => `<img class="${className}" src="${asset(file)}" alt="${esc(alt)}" loading="lazy" decoding="async" draggable="false">`;
const ai = {
  "img6": "sync-creation/ai-img1.svg",
  "img8": "sync-creation/ai-img3.png",
  "img9": "sync-creation/ai-img4.png",
  "imgFrame2065070330": "sync-creation/ai-imgFrame2065070330.svg",
  "imgVector": "sync-creation/ai-imgVector.svg",
  "imgFrame": "sync-creation/ai-imgVector1.svg",
  "img7": "sync-creation/ai-img2.svg",
  "imgImage55": "ai-creation-video-poster.png"
};
function workshopCard(card) {
  const creation = card.kind === 'creation';
  const href = creation ? card.href : `https://www.233leyuan.com/game-detail/${card.id}`;
  const identity = !creation && card.id ? ` data-game-id="${esc(card.id)}" data-preview-action="${esc(card.title)}"` : '';
  const details = creation
    ? `<p class="c-resource-description">${esc(card.description)}</p><span class="c-resource-create">立即创作</span>`
    : `<p class="c-resource-tags">${esc(card.tags)}</p><div class="c-resource-byline">${picture(card.creator.avatar, 'c-resource-avatar')}<span>${esc(card.creator.name)} · ${esc(card.meta)}</span></div>`;
  const expand = `<button class="workshop-expand" type="button" aria-label="打开游戏${esc(card.title)}" aria-haspopup="dialog"><img src="./assets/workshop-dialog/expand.svg" alt=""></button>`;
  const overlay = creation
    ? '<span class="c-resource-create">立即创作</span>'
    : `<div class="c-resource-byline">${picture(card.creator.avatar,'c-resource-avatar')}<span>${esc(card.creator.name)}</span></div>`;
  const inner = `<div class="c-resource-inner"><div class="c-resource-art">${picture(card.cover, 'c-resource-cover', card.title)}${creation ? '' : renderWorkshopBadge(card)}<div class="workshop-overlay">${overlay}${!creation && card.playUrl ? expand : ''}</div></div><div class="c-resource-caption"><h3 title="${esc(card.title)}">${esc(card.title)}</h3>${details}</div></div>`;
  const attrs = `data-source-node="${esc(card.node)}" style="--resource-width:437px;--resource-height:332px"`;
  if(creation) return `<a class="c-resource-card c-resource-creation" href="${esc(href)}" target="_blank" rel="noopener noreferrer" ${attrs}>${inner}</a>`;
  return `<article class="c-resource-card c-resource-game" ${attrs}${identity}>${inner}<button class="workshop-select" type="button" aria-pressed="false" aria-label="选中${esc(card.title)}"></button></article>`;
}
export function renderWorkshop() {
  return `<section class="c-workshop" id="workshop" data-node-id="41147:39974" aria-labelledby="c-workshop-title"><header class="c-workshop-heading"><h2 id="c-workshop-title">你的创意，值得一个完整世界</h2><p>从热门模板到内容资源，把角色、场景与声音，变成可玩的作品。</p></header><div class="c-workshop-carousel"><div class="c-workshop-viewport" tabindex="0" role="region" aria-label="创作游戏与资源，左右方向键浏览"><div class="c-workshop-track">${workshopCards.map(workshopCard).join('')}</div></div></div></section>`;
}
// The carousel owns its demonstration template independently of page sections.
export function renderAIComposer() {
  const motion = id => `data-node-id="41526:${id}" data-ai-motion="41526:${id}"`;
  const code = [`const idea = "forest_adventure";`, `const world = createWorld({ biome: "forest" });`, `world.add(["cabin", "trees", "flowers"]);`, "await buildScene(world);", "enableExploration({ interactive: true });", "renderGame(world);", "await compileInteractions(world);", "world.enableCollisions();", "await preloadSceneAssets(world);", "player.spawn({ x: 0, y: 0 });", "await validateGame(world);", "publishPreview(world);"];
  return `<div class="c-ai-composer">
        <figure class="c-ai-preview" ${motion(9716)} aria-label="预设游戏场景示例"><div class="c-ai-preview-clip">
          <div class="c-ai-glass" ${motion(9719)} aria-hidden="true"><div class="c-ai-glass-position"><div class="c-ai-glass-angle"><div class="c-ai-glass-sweep" ${motion(9720)}></div></div></div></div>
          <div class="c-ai-result-image" ${motion(9721)}><video class="c-ai-result-video" src="${asset('ai-creation-result.mp4')}" poster="${asset(ai.imgImage55)}" muted loop playsinline preload="metadata" aria-label="创作示例视频"></video></div>
        </div><div class="c-ai-canvas-tab" aria-hidden="true">${picture(ai.img6)}<span ${motion(9730)}>#1实现无限想象</span><span class="c-ai-tab-working" ${motion(9731)}>实现创意中...</span></div></figure>
        <div class="c-ai-input-wrap"><div class="c-ai-input-border"><form class="c-ai-form" aria-describedby="c-ai-demo-note">
          <div class="c-ai-input-line"><label class="c-sr-only" for="c-ai-prompt">描述你的游戏创意</label><textarea id="c-ai-prompt" class="c-ai-prompt" rows="1" placeholder="创建一个森林冒险游戏，有可探索的场景和丰富的交互体验…"></textarea></div>
          <div class="c-ai-demo-input" ${motion(9779)} aria-hidden="true"><span>创建一个森林冒险游戏，有可探索的场景和丰富的交互体验…</span></div>
          <div class="c-ai-attachment" hidden><img alt="本地参考图预览"><span></span><button type="button" class="c-ai-remove" aria-label="移除参考图">×</button></div>
          <div class="c-ai-toolbar"><div class="c-ai-tools" ${motion(9782)}><button class="c-ai-attach" type="button" aria-label="添加本地参考图片">${picture(ai.imgFrame2065070330)}</button><input class="c-ai-file" type="file" accept="image/*" hidden><div class="c-ai-mode-wrap"><button class="c-ai-mode" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="c-ai-mode-menu"><span>标准</span>${picture(ai.imgVector)}</button><div class="c-ai-mode-menu" id="c-ai-mode-menu" role="menu" hidden><button type="button" role="menuitemradio" aria-checked="true">标准<span aria-hidden="true">✓</span></button><p>默认创作模式</p></div></div></div>
            <button class="c-ai-submit" type="submit" aria-label="预览创作过程" ${motion(9788)}><span class="c-ai-send-surface" ${motion(9789)}></span><span class="c-ai-send-glyph"><span class="c-ai-send-arrow" ${motion(9791)}>${picture(ai.imgFrame)}</span><span class="c-ai-send-stop" ${motion(9792)}></span></span></button>
          </div><span class="c-ai-demo-caret" ${motion(9793)} aria-hidden="true"></span>
          <div class="c-ai-generating-panel" ${motion(9794)} aria-hidden="true"><span class="c-ai-status-dot" ${motion(9795)}>${picture(ai.img7)}</span><span class="c-ai-status-text">正在创作中</span><div class="c-ai-code-divider"></div><div class="c-ai-code-window"><div class="c-ai-code-flow" ${motion(9799)}>${code.map(line=>`<p>${esc(line)}</p>`).join("")}</div><span class="c-ai-code-fade c-ai-code-fade-top"></span><span class="c-ai-code-fade c-ai-code-fade-bottom"></span></div></div>
          <p class="c-ai-feedback" role="status" hidden></p>
        </form></div><span class="c-ai-demo-pointer" ${motion(9802)} aria-hidden="true">${picture(ai.img8)}<span style="mask-image:url('${asset(ai.img9)}')"></span></span></div>
      </div>`;
}

let previousCleanup;
export function setupCreationSections() {
  previousCleanup?.();
  const controller = new AbortController();
  const {signal} = controller;
  const on = (element,event,handler,options={}) => element?.addEventListener(event,handler,{...options,signal});
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce), (width < 834px)');
  const viewport = document.querySelector('.c-workshop-viewport');
  const templateStrip = document.querySelector('.c-footer-strip');
  if (templateStrip) {
    const tablet = matchMedia('(834px <= width < 1024px)');
    const alignTemplate = () => {
      if (!tablet.matches) {
        templateStrip.removeAttribute('tabindex');
        templateStrip.removeAttribute('role');
        templateStrip.removeAttribute('aria-label');
        return;
      }
      templateStrip.tabIndex = 0;
      templateStrip.setAttribute('role','region');
      templateStrip.setAttribute('aria-label','创作模板，左右方向键浏览');
      templateStrip.scrollLeft = (templateStrip.scrollWidth - templateStrip.clientWidth) / 2;
    };
    on(tablet, 'change', alignTemplate);
    alignTemplate();
  }

  let cleanupWorkshop = () => {};
  if (viewport) {
    const carousel = viewport.closest('.c-workshop-carousel');
    const track = viewport.querySelector('.c-workshop-track');
    const phoneLayout = matchMedia('(width < 834px)');
    const cards = [...track.querySelectorAll('.c-resource-card')];
    let copies = [];
    const autoSpeed = 36, inertiaDecay = 4.5, maxThrowSpeed = 2200;
    let cycle = 0, origin = 0, copySets = 0, initialized = false;
    let frame = 0, lastTime = 0, autoPosition, autoVelocity = autoSpeed;
    let fractionalOffset = 0, expectedScroll = null;
    let onScreen = false, pointerDown = false, activePointerId, dialogOpen = false;
    let pauseUntil = 0, resumeTimer = 0, navigation = null, drag = null, suppressClick = false;
    // Escape can make a restored pointer-activated link match :focus-visible.
    // Only actual keyboard browsing of the row should pause it indefinitely.
    let keyboardBrowsing = false;
    const keyboardFocused = () => keyboardBrowsing && carousel.contains(document.activeElement);
    const canAutoScroll = () => initialized && onScreen && !document.hidden && !reducedMotion.matches &&
      !dialogOpen && !pointerDown && !keyboardFocused() && performance.now() >= pauseUntil;
    const wrap = value => origin + ((value-origin)%cycle+cycle)%cycle;
    const readPosition = () => viewport.scrollLeft-fractionalOffset;
    const writePosition = value => {
      if (!cycle) return;
      // Keep the browser's focus-reveal position, including the first card's leading padding.
      // The next automatic frame can return to an equivalent loop position after focus leaves.
      const nextPosition = phoneLayout.matches ? Math.max(0,Math.min(value,viewport.scrollWidth-viewport.clientWidth)) : keyboardFocused() ? value : wrap(value);
      viewport.scrollLeft = nextPosition;
      expectedScroll = viewport.scrollLeft;
      // Native scrolling rounds to device pixels. Retain the fractional part
      // on the composited track so slow motion does not advance in pixel steps.
      fractionalOffset = expectedScroll-nextPosition;
      track.style.transform = `translate3d(${fractionalOffset}px,0,0)`;
      return nextPosition;
    };
    const stop = () => {cancelAnimationFrame(frame);frame=0;lastTime=0;autoPosition=undefined;autoVelocity=autoSpeed;};
    const refresh = () => {
      if (signal.aborted || !onScreen || document.hidden || (!navigation && !canAutoScroll())) {stop();return;}
      if (!frame) frame=requestAnimationFrame(animate);
    };
    function animate(time) {
      frame=0;
      if (signal.aborted || !onScreen || document.hidden) {stop();return;}
      if (navigation) {
        navigation.start ??= time;
        const progress=Math.min(1,(time-navigation.start)/360);
        const eased=1-Math.pow(1-progress,3);
        writePosition(navigation.from+navigation.distance*eased);
        if (progress===1) {navigation=null;autoPosition=undefined;}
      } else if (canAutoScroll()) {
        autoPosition ??= readPosition();
        const seconds=Math.min(lastTime?time-lastTime:0,50)/1000;
        const decay=Math.exp(-inertiaDecay*seconds);
        const extraVelocity=autoVelocity-autoSpeed;
        // Integrate the throw as it settles into the usual loop speed, in either direction.
        autoPosition=writePosition(autoPosition+autoSpeed*seconds+extraVelocity*(1-decay)/inertiaDecay);
        autoVelocity=autoSpeed+extraVelocity*decay;
        if(Math.abs(autoVelocity-autoSpeed)<.5)autoVelocity=autoSpeed;
      } else {stop();return;}
      lastTime=time;
      refresh();
    }
    const pauseForInput = (duration=1500) => {
      navigation=null;pauseUntil=performance.now()+duration;stop();
      clearTimeout(resumeTimer);resumeTimer=setTimeout(refresh,duration+20);
    };
    const rebuild = () => {
      const rects=cards.map(card=>card.getBoundingClientRect());
      // Only the miniature animation uses a fixed 437px coordinate system.
      viewport.style.setProperty('--workshop-demo-scale', rects[0].width / 437);
      // Use rendered spacing, including fractional layout rounding at browser zoom.
      const gap=rects.length>1 ? rects[1].left-rects[0].right : parseFloat(getComputedStyle(track).columnGap)||24;
      const oldCycle=cycle;
      const phase=initialized && oldCycle ? (readPosition()-origin)/oldCycle : null;
      cycle=rects.at(-1).right-rects[0].left+gap;
      if (!cycle) return;
      const needed=phoneLayout.matches ? 0 : Math.max(1,Math.ceil(viewport.clientWidth/cycle));
      if (needed!==copySets) {
        copies.forEach(copy=>copy.remove());copies=[];copySets=needed;
        const makeCopy=(card,index)=>{
          const copy=document.createElement('div');
          copy.className=card.className+' c-resource-copy';copy.style.cssText=card.style.cssText;
          copy.dataset.resourceCopy=String(index);copy.inert=!card.matches('.c-resource-game');copy.setAttribute('aria-hidden','true');
          copy.innerHTML=card.innerHTML;
          copy.querySelectorAll('button').forEach(button=>button.tabIndex=-1);
          copy.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
          copy.querySelectorAll('img').forEach(img=>{img.loading='eager';});
          copies.push(copy);return copy;
        };
        const before=document.createDocumentFragment(),after=document.createDocumentFragment();
        for(let set=0;set<needed;set++)cards.forEach((card,index)=>before.append(makeCopy(card,index)));
        for(let set=0;set<needed;set++)cards.forEach((card,index)=>after.append(makeCopy(card,index)));
        track.prepend(before);track.append(after);
      }
      origin=copySets*cycle;
      const padding=parseFloat(getComputedStyle(viewport).paddingLeft)||0;
      writePosition(phoneLayout.matches ? 0 : origin+(phase===null ? (cycle-gap+padding*2-viewport.clientWidth)/2 : phase*cycle));
      initialized=true;autoPosition=undefined;autoVelocity=autoSpeed;navigation=null;

      refresh();
    };
    const resizeObserver=new ResizeObserver(rebuild);resizeObserver.observe(viewport);resizeObserver.observe(cards[0]);
    const visibilityObserver=new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;if(!onScreen)navigation=null;refresh();},{threshold:0});
    visibilityObserver.observe(viewport);
    const scrollByCard = direction => {
      const gap=parseFloat(getComputedStyle(track).columnGap)||24;
      const distance=direction*(cards[0].getBoundingClientRect().width+gap);
      pauseForInput();
      if(reducedMotion.matches)writePosition(readPosition()+distance);
      else {navigation={from:readPosition(),distance,start:null};refresh();}
    };

    on(carousel,'focusin',event=>{
      if(!dialogOpen && !pointerDown) keyboardBrowsing=event.target.matches(':focus-visible');
      if(keyboardFocused())navigation=null;
      refresh();
    });
    on(carousel,'focusout',()=>queueMicrotask(()=>{if(!signal.aborted)refresh();}));
    on(document,'visibilitychange',()=>{if(document.hidden)navigation=null;refresh();});
    on(reducedMotion,'change',()=>{if(reducedMotion.matches)navigation=null;refresh();});
    on(viewport,'scroll',()=>{
      if(!initialized || keyboardFocused())return;
      // Programmatic scroll events must not re-wrap a rounded loop boundary.
      if(expectedScroll!==null && Math.abs(viewport.scrollLeft-expectedScroll)<.01)return;
      expectedScroll=null;
      const current=readPosition();
      if(current<origin || current>=origin+cycle){
        const nextPosition=writePosition(current);
        if(drag)drag.left+=nextPosition-current;
      }
    },{passive:true});
    on(viewport,'wheel',event=>{if(event.deltaX || event.shiftKey)pauseForInput();},{passive:true});
    on(viewport,'keydown',event=>{
      if(event.key==='Tab' || event.key==='Enter' || event.key===' ')keyboardBrowsing=true;
      if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return;
      keyboardBrowsing=true;
      event.preventDefault();scrollByCard(event.key==='ArrowLeft'?-1:1);
    });
    on(viewport,'pointerdown',event=>{
      if(event.button!==0 || !event.isPrimary)return;
      // A release outside the browser may never reach this document.
      if(pointerDown) cancelDrag();
      keyboardBrowsing=false;
      pointerDown=true;activePointerId=event.pointerId;pauseForInput();suppressClick=false;
      if(event.pointerType!=='touch')drag={id:event.pointerId,x:event.clientX,left:readPosition(),active:false,lastX:event.clientX,lastTime:event.timeStamp,velocity:0};
    });
    on(window,'pointermove',event=>{
      if(!drag || event.pointerId!==drag.id)return;
      if(!(event.buttons & 1)){cancelDrag();return;}
      const distance=event.clientX-drag.x;
      if(!drag.active && Math.abs(distance)>6){drag.active=true;viewport.setPointerCapture(event.pointerId);viewport.classList.add('is-dragging');}
      if(drag.active){
        event.preventDefault();
        const requested=drag.left-distance;
        const position=writePosition(requested);
        // Rebase at the loop seam without changing the pointer's drag distance.
        drag.left+=position-requested;
        const elapsed=event.timeStamp-drag.lastTime;
        if(elapsed>0){
          const velocity=Math.max(-maxThrowSpeed,Math.min(maxThrowSpeed,-(event.clientX-drag.lastX)*1000/elapsed));
          drag.velocity+=(velocity-drag.velocity)*(1-Math.exp(-elapsed/40));
        }
      }
      drag.lastX=event.clientX;drag.lastTime=event.timeStamp;
    });
    const finishDrag=event=>{
      if(!pointerDown || event.pointerId!==activePointerId)return;
      pointerDown=false;activePointerId=undefined;
      const mouseDrag=drag;
      if(mouseDrag){suppressClick=mouseDrag.active;drag=null;viewport.classList.remove('is-dragging');}
      if(viewport.hasPointerCapture(event.pointerId))viewport.releasePointerCapture(event.pointerId);
      if(mouseDrag){
        clearTimeout(resumeTimer);pauseUntil=0;
        const recent=event.timeStamp-mouseDrag.lastTime<120;
        const throwVelocity=mouseDrag.active && recent && event.type!=='pointercancel' ? mouseDrag.velocity : autoSpeed;
        autoVelocity=!reducedMotion.matches && Math.abs(throwVelocity)>40 ? throwVelocity : autoSpeed;
        autoPosition=readPosition();lastTime=0;
        refresh();
      }else{
        // Touch retains native scrolling and momentum; do not add a second throw.
        pauseForInput();
      }
    };
    function cancelDrag(){
      if(!pointerDown)return;
      finishDrag({pointerId:activePointerId,type:'pointercancel'});
      suppressClick=false;
    }
    on(window,'pointerup',finishDrag,{capture:true});
    on(window,'pointercancel',finishDrag,{capture:true});
    on(viewport,'lostpointercapture',event=>{
      if(event.target===viewport && event.pointerId===activePointerId)cancelDrag();
    });
    on(window,'blur',cancelDrag);
    on(document,'visibilitychange',()=>{if(document.hidden)cancelDrag();});
    on(viewport,'click',event=>{
      if(suppressClick){event.preventDefault();event.stopPropagation();suppressClick=false;return;}
      const game=event.target.closest('.c-resource-game');
      if(game){
        event.preventDefault();
        event.stopPropagation();
        const card=game.dataset.resourceCopy===undefined?game:cards[Number(game.dataset.resourceCopy)];
        for(const item of [...cards,...copies]){
          const active=item===card || cards[Number(item.dataset.resourceCopy)]===card;
          item.classList.toggle('is-selected',active);
          item.querySelector('.workshop-select')?.setAttribute('aria-pressed',String(active));
        }
        if(event.target.closest('.workshop-expand')){
          document.dispatchEvent(new CustomEvent('workshop-game-open',{detail:{card,source:game}}));
        }
        return;
      }
      // Inert copies expose no duplicate links to assistive technology. A pointer click keeps the original link action.
      if(!event.isTrusted)return;
      const copy=copies.find(node=>{const box=node.getBoundingClientRect();return event.clientX>=box.left && event.clientX<=box.right && event.clientY>=box.top && event.clientY<=box.bottom;});
      if(copy){
        event.preventDefault();
        const card=cards[Number(copy.dataset.resourceCopy)];
        if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) window.open(card.href,'_blank','noopener,noreferrer');

        else card.click();
      }
    },{capture:true});
    on(document,'workshop-dialog-change',event=>{
      dialogOpen=event.detail.open;
      if(dialogOpen){navigation=null;cancelDrag();}
      refresh();
    });
    on(viewport,'dragstart',event=>event.preventDefault());
    rebuild();
    cleanupWorkshop=()=>{
      stop();clearTimeout(resumeTimer);resizeObserver.disconnect();visibilityObserver.disconnect();
      viewport.style.removeProperty('--workshop-demo-scale');
      const phase=cycle ? ((readPosition()-origin)%cycle+cycle)%cycle : 0;
      copies.forEach(copy=>copy.remove());track.style.removeProperty('transform');viewport.scrollLeft=phase;viewport.classList.remove('is-dragging');
    };
  }
  const aiSection=document.querySelector('#ai-creation');
  const form=aiSection?.querySelector('.c-ai-form');
  const input=form?.querySelector('.c-ai-prompt');
  on(aiSection?.querySelector('[data-ai-focus]'),'click',()=>input?.focus({preventScroll:true}));
  const fileInput=form?.querySelector('.c-ai-file');
  const attachment=form?.querySelector('.c-ai-attachment');
  const feedback=form?.querySelector('.c-ai-feedback');
  const mode=form?.querySelector('.c-ai-mode');
  const menu=form?.querySelector('.c-ai-mode-menu');
  let previewUrl;
  let selectedFile;
  const showFeedback=message=>{if(feedback){feedback.textContent=message;feedback.hidden=false;}};
  const aiMotion=setupAICreationMotion(aiSection,{signal,feedback:showFeedback});
  const closeMenu=()=>{if(menu)menu.hidden=true;mode?.setAttribute('aria-expanded','false');};
  on(mode,'click',()=>{
    const open=menu.hidden; menu.hidden=!open; mode.setAttribute('aria-expanded',String(open)); if(open)menu.querySelector('button')?.focus();
  });
  on(menu?.querySelector('button'),'click',()=>{closeMenu();mode.focus();});
  on(document,'pointerdown',event=>{if(!event.target.closest('.c-ai-mode-wrap'))closeMenu();});
  on(document,'keydown',event=>{if(event.key==='Escape' && menu && !menu.hidden){closeMenu();mode.focus();}});
  on(form?.querySelector('.c-ai-attach'),'click',()=>fileInput?.click());
  const clearAttachment=()=>{
    if(previewUrl)URL.revokeObjectURL(previewUrl); previewUrl=undefined;selectedFile=undefined;
    if(fileInput)fileInput.value='';
    if(attachment){attachment.hidden=true;attachment.querySelector('img').removeAttribute('src');}
  };
  on(fileInput,'change',()=>{
    const file=fileInput.files?.[0]; if(!file)return;
    if(!file.type.startsWith('image/')){showFeedback('请选择图片文件作为参考图。');fileInput.value='';return;}
    clearAttachment();selectedFile=file;previewUrl=URL.createObjectURL(file);
    const preview=attachment.querySelector('img');preview.src=previewUrl;attachment.querySelector('span').textContent=file.name;attachment.hidden=false;
    if(feedback)feedback.hidden=true;
  });
  on(attachment?.querySelector('img'),'error',()=>{clearAttachment();showFeedback('这张图片无法预览，请换一张图片。');});
  on(form?.querySelector('.c-ai-remove'),'click',()=>{clearAttachment();form.querySelector('.c-ai-attach').focus();});
  on(form,'submit',event=>{
    event.preventDefault(); closeMenu();
    if(aiMotion.generating()){aiMotion.stop();return;}
    const prompt=input.value.trim();
    if(!prompt){showFeedback('写下你的游戏创意，就可以准备开始创作。');input.focus();return;}
    // A future real integration may prevent this event and take ownership of the request.
    const request=new CustomEvent('creation:request',{bubbles:true,cancelable:true,detail:{prompt,mode:'standard',file:selectedFile || null}});
    if(form.dispatchEvent(request))aiMotion.preview();
    else aiMotion.takeover();
  });
  // Template content is detached/inert: removing the standalone AI section must
  // not remove the miniature's source or load an invisible second video player.
  const composerTemplate=document.createElement('template');
  composerTemplate.innerHTML=renderAIComposer();
  const cleanupMedia=setupWorkshopMedia(viewport,{signal,composer:composerTemplate.content.querySelector('.c-ai-composer')});
  previousCleanup=()=>{controller.abort();cleanupMedia();cleanupWorkshop();aiMotion.cleanup();if(previewUrl)URL.revokeObjectURL(previewUrl);};
  return previousCleanup;
}



