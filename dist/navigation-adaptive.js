// Fit existing navigation destinations between the header and menu toggle.
const nav = document.querySelector('#main-nav');
const header = document.querySelector('.site-header');
const toggle = document.querySelector('.sidebar-toggle');
const items = [...nav.querySelectorAll('.nav-item')];
const mobile = matchMedia('(width < 834px)');
const rail = matchMedia('(width >= 834px)');
// The local rail already provides a two-page menu. Keep it when space allows.
let frame = 0;
let wasMobile = false;
function layout() {
  frame = 0;
  if (!rail.matches) {
    if (!wasMobile) nav.scrollLeft = nav.scrollTop = 0;
    wasMobile = true;
    nav.style.removeProperty('--nav-fit-top');
    nav.style.removeProperty('--nav-fit-height');
    document.body.classList.remove('nav-short-viewport');
    return;
  }
  if (wasMobile) nav.scrollLeft = nav.scrollTop = 0;
  wasMobile = false;
  const top = Math.max(12, header.getBoundingClientRect().bottom + 12);
  const style = getComputedStyle(toggle);
  let bottom = innerHeight - 12;
  const reserved = parseFloat(style.bottom) + 48;
  const short = bottom - top - reserved < 108;
  document.body.classList.toggle('nav-short-viewport', short);
  if (!short) bottom -= reserved;
  const available = Math.max(0, bottom - top);
  nav.style.setProperty('--nav-fit-height', available + 'px');
  const preferredTop = innerWidth >= 1440 ? 170 : (innerHeight - nav.offsetHeight) / 2 - 40;
  nav.style.setProperty('--nav-fit-top', Math.max(top, Math.min(preferredTop, bottom - nav.offsetHeight)) + 'px');
}
function schedule() { if (!frame) frame = requestAnimationFrame(layout); }
window.addEventListener('resize', schedule, {passive:true});
window.visualViewport?.addEventListener('resize', schedule);
new ResizeObserver(schedule).observe(header);
layout();

// Keep all original tab actions; swiping moves a finite strip of five slots.
let drag = null, suppressClickUntil = 0;
nav.addEventListener('pointerdown', event => {
  if (!mobile.matches || !event.isPrimary || event.button > 0) return;
  drag = {id:event.pointerId,startX:event.clientX,startY:event.clientY,lastX:event.clientX,moved:false};
});
nav.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
  if (!drag.moved) {
    if (Math.abs(dy) > Math.max(5,Math.abs(dx))) {drag=null;return;}
    if (Math.abs(dx) < 5) return;
    drag.moved = true;
    nav.classList.add('is-nav-dragging');
    nav.setPointerCapture(event.pointerId);
  }
  event.preventDefault();
  nav.scrollLeft = Math.max(0,Math.min(nav.scrollWidth-nav.clientWidth,nav.scrollLeft-(event.clientX-drag.lastX)));
  drag.lastX = event.clientX;
}, {passive:false});
function releaseDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const {id,moved} = drag, position = nav.scrollLeft;
  drag = null;
  nav.classList.remove('is-nav-dragging');
  if (nav.hasPointerCapture(id)) nav.releasePointerCapture(id);
  if (moved) {
    suppressClickUntil = performance.now()+400;
    const step = items[0].getBoundingClientRect().width;
    nav.scrollTo({left:Math.min(nav.scrollWidth-nav.clientWidth,Math.round(position/step)*step),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
}
nav.addEventListener('pointerup', releaseDrag);
nav.addEventListener('pointercancel', releaseDrag);
nav.addEventListener('lostpointercapture', event => {if(event.target===nav) releaseDrag(event);});
nav.addEventListener('click', event => {
  if (event.detail && performance.now()<suppressClickUntil) {event.preventDefault();event.stopImmediatePropagation();}
}, true);
