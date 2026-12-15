// Reuse the original cards and their bound actions across desktop/mobile layouts.
const mobile = matchMedia('(width < 834px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce), (width < 834px)');
function initialize(hero) {
  const main = hero.querySelector('.u-hero-main');
  const grid = hero.querySelector('.u-hero-small-grid');
  if (!main || !grid) return;
  const small = [...grid.children];
  const cards = [main, ...small];
  const track = document.createElement('div');
  track.className = 'mobile-hero-track';
  track.setAttribute('aria-label', '推荐游戏轮播');
  const dots = document.createElement('div');
  dots.className = 'mobile-hero-dots daily-dots';
  dots.setAttribute('aria-label', '选择推荐游戏');
  let active = 0, timer, visible = false, touching = false;
  const ctas = small.map(card => {
    const cta = document.createElement('span');
    cta.className = 'u-play-main mobile-hero-cta';
    cta.textContent = '开始游戏';
    return cta;
  });
  function mark() {
    active = Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / (cards[0].offsetWidth + 8))));
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === active)));
    cards.forEach((card, i) => {card.inert = mobile.matches && i !== active;});
  }
  function schedule() {
    clearTimeout(timer);
    if (!mobile.matches || !visible || touching || reduced.matches || document.hidden || hero.contains(document.activeElement)) return;
    timer = setTimeout(() => go((active + 1) % cards.length), 5000);
  }
  function go(index) {
    track.scrollTo({left:index * (cards[0].offsetWidth + 8),behavior:reduced.matches ? 'instant' : 'smooth'});
    schedule();
  }
  cards.forEach((card, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `第${i + 1}张：${card.querySelector('.u-hero-copy h1,.u-hero-small-title').textContent}`);
    dot.append(document.createElement('span'));
    dot.addEventListener('click', () => go(i));
    dots.append(dot);
  });
  function layout() {
    if (mobile.matches) {
      hero.classList.add('mobile-hero-carousel');
      hero.append(track, dots);
      track.append(...cards);
      grid.hidden = true;
      small.forEach((card,i) => card.querySelector('.u-hero-small-content').append(ctas[i]));
      track.scrollLeft = active * (cards[0].offsetWidth + 8);
      mark();
    } else if (track.isConnected) {
      hero.classList.remove('mobile-hero-carousel');
      hero.insertBefore(main, grid);
      grid.append(...small);
      grid.hidden = false;
      ctas.forEach(cta => cta.remove());
      track.remove();dots.remove();
      cards.forEach(card => {card.inert = false;});
    }
    schedule();
  }
  track.addEventListener('scroll', () => {mark();schedule();}, {passive:true});
  track.addEventListener('pointerdown', () => {touching = true;clearTimeout(timer);}, {passive:true});
  const release = () => {if (touching) {touching = false;schedule();}};
  window.addEventListener('pointerup', release, {passive:true});
  window.addEventListener('pointercancel', release, {passive:true});
  hero.addEventListener('focusin', () => clearTimeout(timer));
  hero.addEventListener('focusout', () => setTimeout(schedule));
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(entries => {visible = entries[0].intersectionRatio >= .5;schedule();}, {threshold:.5}).observe(hero);
  new ResizeObserver(() => {if(mobile.matches){track.scrollLeft = active * (cards[0].offsetWidth + 8);mark();}}).observe(hero);
  mobile.addEventListener('change', layout);
  reduced.addEventListener('change', schedule);
  layout();
}
// The local home page mounts once, after its dynamic module has loaded.
const root = document.getElementById('main');
function mount() {
  const hero = root.querySelector('.recommendation > .u-hero');
  if (!hero) return;
  observer.disconnect();
  initialize(hero);
}
const observer = new MutationObserver(mount);
observer.observe(root, {childList:true});
mount();

