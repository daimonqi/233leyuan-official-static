// Keep the original interactive cards in one two-row grid. Edge buttons page the whole grid.
export function initDiscoveryLayout() {
  const popular = document.querySelector('#popular-categories .u-popular-grid');
  if (popular) {
    popular.id = 'landing-game-grid';
    initShelf(popular, '分类游戏');
    document.addEventListener('landing-games-changed', () => { popular.scrollLeft = 0; });
  }
  for (const grid of document.querySelectorAll('.home-shelf > :is(.l-game-grid,.u-discovery-grid)')) {
    initShelf(grid, grid.closest('section').getAttribute('aria-label') || grid.closest('section').querySelector('h2').textContent);
  }
}

function initShelf(grid, name) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const desktop = matchMedia('(min-width:744px)');
  const edges = [-1, 1].map(step => {
    const button = document.createElement('button');
    button.className = 'daily-edge';
    button.type = 'button';
    button.hidden = true;
    button.dataset.step = step;
    button.setAttribute('aria-label', (step < 0 ? '上一组' : '下一组') + name);
    button.setAttribute('aria-controls', grid.id);
    button.addEventListener('click', () => go(step > 0));
    return button;
  });
  grid.after(...edges);

  let limit = 0;
  function updateEdges() {
    const [back, forward] = edges;
    const focused = document.activeElement;
    back.hidden = !limit || grid.scrollLeft < 1;
    forward.hidden = !limit || grid.scrollLeft >= limit - 1;
    if (focused === back && back.hidden && !forward.hidden) forward.focus({ preventScroll:true });
    if (focused === forward && forward.hidden && !back.hidden) back.focus({ preventScroll:true });
  }
  function measure() {
    limit = desktop.matches ? Math.max(0, grid.scrollWidth - grid.clientWidth) : 0;
    updateEdges();
  }
  function go(end) {
    grid.scrollTo({ left:end ? limit : 0, behavior:reduced.matches ? 'instant' : 'smooth' });
  }
  new ResizeObserver(measure).observe(grid);
  desktop.addEventListener('change', measure);
  grid.addEventListener('scroll', updateEdges, { passive:true });

  measure();

  // Leave touch panning and vertical scrolling to the browser. A click must
  // reach the existing preview handler unless a mouse drag actually started.
  let drag;
  grid.addEventListener('pointerdown', event => {
    if (!limit || event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { id:event.pointerId, x:event.clientX, left:grid.scrollLeft, moved:false };
  });
  grid.addEventListener('dragstart', event => {
    if (drag) event.preventDefault();
  });
  grid.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const distance = drag.x - event.clientX;
    if (!drag.moved) {
      if (Math.abs(distance) < 5) return;
      drag.moved = true;
      grid.setPointerCapture(event.pointerId);
      grid.classList.add('is-panning');
    }
    grid.scrollLeft = drag.left + distance;
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const { moved, left } = drag;
    drag = null;
    if (!moved) return;
    const delta = grid.scrollLeft - left;
    const end = Math.abs(delta) >= 36 ? delta > 0 : left > limit / 2;
    grid.classList.remove('is-panning');
    go(end);
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  grid.addEventListener('lostpointercapture', release);
}
