// Give the existing search experience a mobile page route without duplicating data.
const mobile = matchMedia('(width < 834px)');
const panel = () => document.querySelector('.leyuan-search-panel');
let background = [], previousTitle = document.title;
let searchDecorations = [], submitContent = null, previousHint = null;
function close() {window.dispatchEvent(new Event('mobile-search-close'));}
function syncViewport() {
  const view = window.visualViewport;
  document.documentElement.style.setProperty('--mobile-search-height', `${view?.height || innerHeight}px`);
  document.documentElement.style.setProperty('--mobile-search-top', `${view?.offsetTop || 0}px`);
}
function route() {
  if (mobile.matches && location.hash === '#search') {
    const input = document.querySelector('.search-box input');
    input?.click();
  } else if (panel()?.classList.contains('is-mobile-page')) close();
}
window.addEventListener('mobile-search-opened', () => {
  const el = panel();
  const box = el.querySelector('.search-box');
  const submit = box.querySelector('.search-submit');
  const input = box.querySelector('input');
  previousHint = input.getAttribute('enterkeyhint');
  input.setAttribute('enterkeyhint','search');
  if (!searchDecorations.length) {
    const icon = document.createElement('span');
    icon.className='mobile-search-leading';icon.setAttribute('aria-hidden','true');
    icon.innerHTML='<svg viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" d="M2 7a5 5 0 1 1 10 0A5 5 0 0 1 2 7m5-7a7 7 0 1 0 4.192 12.606l3.1 3.101a1 1 0 0 0 1.415-1.414l-3.1-3.1A7 7 0 0 0 7 0"/></svg>';
    const divider = document.createElement('span');
    divider.className='mobile-search-divider';divider.setAttribute('aria-hidden','true');
    box.prepend(icon);submit.before(divider);
    submitContent=[...submit.childNodes];submit.textContent='搜索';
    searchDecorations=[icon,divider];
  }
  if (!el.querySelector('.mobile-search-back')) {
    const back = document.createElement('button');
    back.type = 'button';back.className = 'mobile-search-back';
    back.setAttribute('aria-label', '返回首页');
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg>';
    back.addEventListener('click', close);
    el.prepend(back);
  }
  if (location.hash !== '#search') history.pushState({...history.state,leyuanMobileSearch:true}, '', '#search');
  previousTitle = document.title;
  document.title = '搜索 · 233乐园';
  document.body.classList.add('mobile-search-open');
  background = [...document.querySelectorAll('.site-header,.navigation-rail,main')].map(node => ({node,inert:node.inert}));
  background.forEach(({node}) => {node.inert = true;});
  el.setAttribute('aria-modal', 'true');
  syncViewport();
});
window.addEventListener('mobile-search-closed', () => {
  const input = document.querySelector('.search-box input');
  if (previousHint === null) input?.removeAttribute('enterkeyhint');
  else input?.setAttribute('enterkeyhint', previousHint);
  const submit = document.querySelector('.search-box .search-submit');
  if (submit && submitContent) submit.replaceChildren(...submitContent);
  searchDecorations.forEach(el=>el.remove());searchDecorations=[];submitContent=null;
  document.body.classList.remove('mobile-search-open');
  background.forEach(({node,inert}) => {node.inert = inert;});background = [];
  document.title = previousTitle;
  panel()?.setAttribute('aria-modal','false');
  if (location.hash === '#search') {
    if (history.state?.leyuanMobileSearch) history.back();
    else history.replaceState(history.state, '', location.pathname + location.search);
  }
});
window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);
window.visualViewport?.addEventListener('resize', syncViewport);
window.visualViewport?.addEventListener('scroll', syncViewport);
window.addEventListener('resize', syncViewport);
mobile.addEventListener('change', () => {
  if (panel()?.open) close();
  if (mobile.matches) route();
});
syncViewport();route();
if (!panel()) window.addEventListener('load', route, {once:true});
