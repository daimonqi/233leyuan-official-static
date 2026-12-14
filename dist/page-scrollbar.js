// A compact view of the native document scroll position. Wheel, touch and page keyboard scrolling stay native.
let previousCleanup;

export function setupPageScrollbar() {
  previousCleanup?.();
  const controller = new AbortController();
  const { signal } = controller;
  const on = (node, event, handler, options = {}) => node.addEventListener(event, handler, { ...options, signal });
  const desktop = matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  const scroller = document.scrollingElement || root;
  const main = document.querySelector('#main');
  const bar = document.createElement('div');
  bar.className = 'page-scrollbar';
  bar.hidden = true;
  bar.tabIndex = 0;
  bar.setAttribute('role', 'scrollbar');
  bar.setAttribute('aria-label', '页面滚动');
  bar.setAttribute('aria-orientation', 'vertical');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', '0');
  if (main) bar.setAttribute('aria-controls', main.id);
  bar.innerHTML = '<span class="page-scrollbar-rail" aria-hidden="true"></span><span class="page-scrollbar-thumb" aria-hidden="true"></span>';
  document.body.append(bar);
  const thumb = bar.querySelector('.page-scrollbar-thumb');
  let frame = 0, maxScroll = 0, thumbTop = 0, travel = 0, drag = null;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const endDrag = () => {
    if (drag && bar.hasPointerCapture(drag.id)) bar.releasePointerCapture(drag.id);
    drag = null;
    bar.classList.remove('is-dragging');
  };
  function update() {
    frame = 0;
    if (signal.aborted) return;
    maxScroll = Math.max(0, scroller.scrollHeight - root.clientHeight);
    const locked = [root, document.body].some(node => /^(hidden|clip)$/.test(getComputedStyle(node).overflowY));
    const active = desktop.matches && maxScroll > 1 && !locked;
    root.classList.toggle('has-page-scrollbar', active);
    bar.hidden = !active;
    if (!active) { endDrag(); return; }
    travel = Math.max(0, bar.clientHeight - thumb.offsetHeight);
    const progress = clamp(scroller.scrollTop / maxScroll, 0, 1);
    thumbTop = progress * travel;
    thumb.style.transform = `translate3d(0,${thumbTop}px,0)`;
    const percent = Math.round(progress * 100);
    bar.setAttribute('aria-valuenow', String(percent));
    bar.setAttribute('aria-valuetext', `已滚动 ${percent}%`);
  }
  const schedule = () => { if (!frame && !signal.aborted) frame = requestAnimationFrame(update); };
  const scrollTo = top => {
    // Explicitly instant for direct manipulation, independent of the page's anchor-scroll preference.
    window.scrollTo({ top: clamp(top, 0, maxScroll), behavior: 'instant' });
    schedule();
  };
  const movePointer = clientY => {
    if (!drag || !travel) return;
    const position = clientY - bar.getBoundingClientRect().top - drag.grip;
    scrollTo(clamp(position / travel, 0, 1) * maxScroll);
  };
  on(bar, 'pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || bar.hidden) return;
    event.preventDefault();
    update();
    const y = event.clientY - bar.getBoundingClientRect().top;
    const thumbHeight = thumb.offsetHeight;
    const onThumb = y >= thumbTop && y <= thumbTop + thumbHeight;
    drag = { id: event.pointerId, grip: onThumb ? y - thumbTop : thumbHeight / 2 };
    bar.setPointerCapture(event.pointerId);
    bar.classList.add('is-dragging');
    movePointer(event.clientY);
  });
  on(bar, 'pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    event.preventDefault();
    movePointer(event.clientY);
  });
  on(bar, 'pointerup', endDrag);
  on(bar, 'pointercancel', endDrag);
  on(bar, 'lostpointercapture', endDrag);
  on(bar, 'keydown', event => {
    const page = root.clientHeight * .9;
    const actions = {
      ArrowUp: scroller.scrollTop - 40, ArrowDown: scroller.scrollTop + 40,
      PageUp: scroller.scrollTop - page, PageDown: scroller.scrollTop + page,
      Home: 0, End: maxScroll, ' ': scroller.scrollTop + (event.shiftKey ? -page : page)
    };
    if (!(event.key in actions)) return;
    event.preventDefault();
    scrollTo(actions[event.key]);
  });
  on(window, 'scroll', schedule, { passive: true });
  on(window, 'resize', schedule, { passive: true });
  on(document, 'visibilitychange', schedule);
  on(desktop, 'change', schedule);
  const resize = new ResizeObserver(schedule);
  resize.observe(document.body);
  if (main) resize.observe(main);
  const lockObserver = new MutationObserver(schedule);
  lockObserver.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
  lockObserver.observe(root, { attributes: true, attributeFilter: ['style'] });
  update();
  previousCleanup = () => {
    controller.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    lockObserver.disconnect();
    endDrag();
    bar.remove();
    root.classList.remove('has-page-scrollbar');
  };
  return previousCleanup;
}
