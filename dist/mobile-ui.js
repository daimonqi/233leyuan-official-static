// Disable pointer-hover presentation by viewport, including desktop emulation.
(() => {
  const mobile = matchMedia('(width < 834px)');
  // Scope existing desktop hover selectors without changing keyboard focus or tap actions.
  function scopeHover(rules) {
    for (const rule of rules) {
      if (rule.selectorText?.includes(':hover')) {
        rule.selectorText = rule.selectorText.replaceAll(':hover', ':hover:where(html:not([data-mobile-ui]) *)');
      }
      if (rule.cssRules) scopeHover(rule.cssRules);
    }
  }
  for (const sheet of document.styleSheets) {
    if (!sheet.href || new URL(sheet.href).origin === location.origin) scopeHover(sheet.cssRules);
  }
  for (const type of ['pointerenter','mouseenter']) {
    document.addEventListener(type, event => {
      if (mobile.matches) event.stopImmediatePropagation();
    }, true);
  }
  function sync() {
    document.documentElement.toggleAttribute('data-mobile-ui',mobile.matches);
    if (mobile.matches) {
      document.querySelectorAll('.nav-item,.i-preview-host').forEach(el=>el.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'})));
      document.querySelectorAll('.i-preview-video').forEach(video=>{video.pause();video.classList.remove('i-preview-playing');});
    }
  }
  mobile.addEventListener('change',sync);
  sync();
})();


// Touch uses native scrolling. Add pointer dragging only to rows without their own handler.
(() => {
  const rows='.daily-date-window,.phone-tabs,.landing-category-window,#landing-game-grid,.hn-grid,.mobile-hero-track,#friends-game-grid,#works-grid';
  let drag, blocked;
  document.addEventListener('pointerdown',e=>{
    blocked=null;
    if(!document.documentElement.hasAttribute('data-mobile-ui')||e.pointerType==='touch'||!e.isPrimary||e.button!==0)return;
    const row=e.target.closest(rows);
    if(row && row.scrollWidth>row.clientWidth) drag={row,id:e.pointerId,x:e.clientX,left:row.scrollLeft};
  },true);
  document.addEventListener('dragstart',e=>{if(drag)e.preventDefault()},true);
  document.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=drag.x-e.clientX;
    if(!drag.moved){
      if(Math.abs(dx)<5)return;
      drag.moved=true;
      drag.row.setPointerCapture(e.pointerId);
      drag.row.classList.add('phone-dragging');
    }
    drag.row.scrollLeft=drag.left+dx;
  },true);
  function end(e){
    if(e.pointerId!==drag?.id)return;
    const {row,moved}=drag;
    drag=null;
    if(!moved)return;
    blocked=row;
    row.classList.remove('phone-dragging');
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(name,end,true);
  document.addEventListener('click',e=>{
    if(e.detail && blocked?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}
    blocked=null;
  },true);
})();
