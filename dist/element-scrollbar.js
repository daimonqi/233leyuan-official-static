// A small control for an element's native scrolling; its content remains wheel/touch scrollable.
const instances = new WeakMap();
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function setupElementScrollbar({ scroller, host, signal, label = '搜索列表滚动' }) {
  if (!scroller || !host || signal?.aborted) return { update() {}, destroy() {} };
  instances.get(scroller)?.destroy();
  const controller = new AbortController();
  const on = (node, type, callback, options = {}) => node.addEventListener(type, callback, { ...options, signal: controller.signal });
  const desktop = matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)');
  const bar = document.createElement('div');
  bar.className = 'page-scrollbar element-scrollbar';
  bar.hidden = true;
  bar.tabIndex = 0;
  bar.setAttribute('role', 'scrollbar');
  bar.setAttribute('aria-label', label);
  bar.setAttribute('aria-orientation', 'vertical');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', '0');
  if (scroller.id) {
    bar.id = `${scroller.id}-scrollbar`;
    bar.setAttribute('aria-controls', scroller.id);
  }
  const rail = document.createElement('span');
  rail.className = 'page-scrollbar-rail';
  rail.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('span');
  thumb.className = 'page-scrollbar-thumb';
  thumb.setAttribute('aria-hidden', 'true');
  bar.append(rail, thumb);
  host.append(bar);
  let frame = 0, maxScroll = 0, thumbTop = 0, travel = 0, drag = null, destroyed = false;

  function endDrag(event) {
    if (event && drag && event.pointerId !== drag.id) return;
    const previous = drag;
    drag = null;
    bar.classList.remove('is-dragging');
    if (previous) {
      event?.stopPropagation();
      if (bar.hasPointerCapture?.(previous.id)) bar.releasePointerCapture(previous.id);
    }
  }
  function isVisible() {
    const dialog = host.closest('dialog');
    if (host.hidden || scroller.hidden || (dialog && !dialog.open)) return false;
    return host.getClientRects().length > 0 && scroller.getClientRects().length > 0 &&
      getComputedStyle(host).visibility !== 'hidden' && getComputedStyle(scroller).visibility !== 'hidden';
  }
  function update() {
    if (destroyed) return;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    const active = desktop.matches && scroller.clientHeight > 0 && maxScroll > 1 && isVisible();
    if (scroller.classList.contains('has-element-scrollbar') !== active) scroller.classList.toggle('has-element-scrollbar', active);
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
  function schedule() { if (!frame && !destroyed) frame = requestAnimationFrame(update); }
  function scrollTo(top) {
    const value = clamp(top, 0, maxScroll);
    scroller.scrollTo({ top: value, behavior: 'instant' });
    update();
  }
  function movePointer(clientY) {
    if (!drag || !travel) return;
    const position = clientY - bar.getBoundingClientRect().top - drag.grip;
    scrollTo(clamp(position / travel, 0, 1) * maxScroll);
  }

  on(bar, 'pointerdown', event => {
    if (event.button !== 0 || event.isPrimary === false || bar.hidden) return;
    event.preventDefault(); event.stopPropagation();
    update();
    if (bar.hidden) return;
    const y = event.clientY - bar.getBoundingClientRect().top;
    const height = thumb.offsetHeight;
    const onThumb = y >= thumbTop && y <= thumbTop + height;
    drag = { id: event.pointerId, grip: onThumb ? y - thumbTop : height / 2 };
    bar.setPointerCapture(event.pointerId);
    bar.classList.add('is-dragging');
    movePointer(event.clientY);
  });
  on(bar, 'pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    event.preventDefault(); event.stopPropagation();
    movePointer(event.clientY);
  });
  on(bar, 'pointerup', endDrag);
  on(bar, 'pointercancel', endDrag);
  on(bar, 'lostpointercapture', endDrag);
  on(window, 'blur', () => endDrag());
  on(bar, 'keydown', event => {
    if (bar.hidden || event.isComposing) return;
    const page = scroller.clientHeight * .9;
    const actions = {
      ArrowUp: scroller.scrollTop - 40, ArrowDown: scroller.scrollTop + 40,
      PageUp: scroller.scrollTop - page, PageDown: scroller.scrollTop + page,
      Home: 0, End: maxScroll, ' ': scroller.scrollTop + (event.shiftKey ? -page : page)
    };
    if (!Object.hasOwn(actions, event.key)) return;
    event.preventDefault(); event.stopPropagation();
    scrollTo(actions[event.key]);
  });
  on(bar, 'wheel', event => {
    if (bar.hidden || event.ctrlKey) return;
    event.preventDefault(); event.stopPropagation();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientHeight : 1;
    scrollTo(scroller.scrollTop + event.deltaY * unit);
  }, { passive: false });
  on(scroller, 'scroll', schedule, { passive: true });
  on(scroller, 'load', schedule, { capture: true });
  on(window, 'resize', schedule, { passive: true });
  on(document, 'visibilitychange', schedule);
  on(desktop, 'change', update);
  const resize = new ResizeObserver(schedule);
  resize.observe(host);
  resize.observe(scroller);
  const contentObserver = new MutationObserver(schedule);
  contentObserver.observe(scroller, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'src', 'srcset', 'sizes', 'width', 'height'] });
  const visibilityObserver = new MutationObserver(schedule);
  const dialog = host.closest('dialog');
  [host, ...(dialog && dialog !== host ? [dialog] : [])].forEach(node => visibilityObserver.observe(node, { attributes: true, attributeFilter: ['open', 'hidden', 'style', 'class'] }));

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    controller.abort();
    cancelAnimationFrame(frame);
    frame = 0;
    resize.disconnect(); contentObserver.disconnect(); visibilityObserver.disconnect();
    endDrag();
    bar.remove();
    scroller.classList.remove('has-element-scrollbar');
    signal?.removeEventListener('abort', destroy);
    if (instances.get(scroller)?.destroy === destroy) instances.delete(scroller);
  }
  signal?.addEventListener('abort', destroy, { once: true });
  const api = { update, destroy };
  instances.set(scroller, api);
  update();
  return api;
}
