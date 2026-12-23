import { setupIncomeDialog } from './income-dialog.js?v=sheet1';
const SPEED = 24;
const DRAG_THRESHOLD = 5;
const modulo = (value, length) => ((value % length) + length) % length;

export function setupCreatorCarousel(root = document) {
  const cleanups = [...root.querySelectorAll('.l-creator-follow-viewport, .post-viewport')].map(setup);
  return () => cleanups.forEach(cleanup => cleanup?.());
}

function setup(viewport) {
  viewport._creatorCarouselCleanup?.();
  const isPosts = viewport.matches('.post-viewport');
  const track = viewport.querySelector(isPosts ? '.post-track' : '.l-creator-follow-grid');
  const originals = [...track.children];
  if (!originals.length) return;
  const initialPhase = isPosts || viewport.dataset.carouselAlign === 'start' ? 0 : -parseFloat(getComputedStyle(track).left || 0) - viewport.getBoundingClientRect().left;
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (width < 834px)');
  const copies = [];
  const paged = !!viewport.closest('.l-creators-leaderboard');
  const narrow = matchMedia('(width < 834px)');
  let compact = false, stops = [];
  let pageFrame = 0, shell;

  function updateCreatorEdges() {
    for (const button of shell.querySelectorAll('.creator-group-edge')) {
      button.disabled = compact && (button.dataset.direction === '-1'
        ? viewport.scrollLeft <= 1 : viewport.scrollLeft >= cycle - 1);
    }
  }
  function nearestStop(left) {
    return stops.reduce((best, x) => Math.abs(x - left) < Math.abs(best - left) ? x : best, 0);
  }
  function settle(left) {
    viewport.scrollTo({left, behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  let cycle = 0, origin = 0, position = 0, frame = 0, lastTime = 0;
  let firstReveal = 0;
  let visible = false, hovering = false, pressed = false, scrolling = false, scrollTimer = 0;
  let expectedScroll = null, destroyed = false, initialized = false;
  let activePointerId = null, drag = null, suppressClickUntil = 0;
  const focused = () => viewport.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  const on = (target, type, handler, options = {}) => target.addEventListener(type, handler, { ...options, signal });
  // Posts have a finite first and last page. Only the pointer handling is shared.
  const postEdges = isPosts ? viewport.parentElement.querySelectorAll('.daily-edge') : [];
  if (isPosts) {
    const panel = viewport.parentElement;
    const obstacles = document.querySelectorAll('#main-nav, .sidebar-toggle');
    function placePrevious() {
      if (narrow.matches || !panel.matches(':hover, :focus-within')) return;
      const rect = panel.getBoundingClientRect();
      const y = rect.top + rect.height / 2;
      let left = 12;
      for (const obstacle of obstacles) {
        const box = obstacle.getBoundingClientRect();
        if (box.width && box.bottom > y - 24 && box.top < y + 24 && box.left < rect.left + 60)
          left = Math.max(left, box.right - rect.left + 12);
      }
      panel.style.setProperty('--post-prev-left', left + 'px');
    }
    on(panel, 'pointerenter', placePrevious);
    on(panel, 'focusin', placePrevious);
    on(window, 'scroll', placePrevious, {passive:true});
    on(window, 'resize', placePrevious);
    for (const obstacle of obstacles) on(obstacle, 'transitionend', placePrevious);
  }
  function updatePostEdges() {
    const max = viewport.scrollWidth - viewport.clientWidth;
    for (const edge of postEdges) {
      const prev = edge.dataset.step === '-1';
      const available = prev ? viewport.scrollLeft > 1 : viewport.scrollLeft < max - 1;
      viewport.classList.toggle(prev ? 'can-prev' : 'can-next', available);
      const transfer = !available && document.activeElement === edge;
      edge.hidden = !available;
      if (transfer && max > 1) {
        const other = postEdges[prev ? 1 : 0];
        other.hidden = false;
        other.focus({ preventScroll:true });
      }
    }
  }
  for (const edge of postEdges) {
    on(edge, 'click', () => {
      const stride = originals[1]?.offsetLeft - originals[0].offsetLeft || viewport.clientWidth;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const count = Math.max(1, Math.floor(((narrow.matches ? viewport.clientWidth : viewport.parentElement.clientWidth) + gap) / stride));
      viewport.scrollBy({left: Number(edge.dataset.step) * count * stride, behavior: reduced.matches ? 'instant' : 'smooth'});
    });
  }
  if (paged) {
    shell = document.createElement('div');
    shell.className = 'creator-group-shell';
    viewport.before(shell);
    shell.append(viewport);
    for (const direction of [-1, 1]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'creator-group-edge';
      button.dataset.direction = direction;
      button.setAttribute('aria-label', direction < 0 ? '上一组创作者' : '下一组创作者');
      button.innerHTML = '<span aria-hidden="true"><svg viewBox="0 0 20 20"><path d="m7.5 4 6 6-6 6"/></svg></span>';
      shell.append(button);
      on(button, 'click', () => {
        if (!cycle || pageFrame) return;
        if (compact) {
          const left = viewport.scrollLeft;
          const stride = stops[1] || viewport.clientWidth;
          const count = narrow.matches ? 1 : Math.max(1, Math.round(viewport.clientWidth / stride));
          const next = stops[Math.min(stops.length - 1, Math.max(0, stops.indexOf(nearestStop(left)) + direction * count))];
          if (next !== undefined) settle(next);
          return;
        }
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        const stride = originals[0].getBoundingClientRect().width + gap;
        const count = Math.max(1, Math.round((viewport.clientWidth + gap) / stride));
        const start = viewport.scrollLeft;
        const target = origin + (Math.round((start - origin) / stride) + direction * count) * stride;
        if (reduced.matches) { write(target); return; }
        const began = performance.now();
        const animate = now => {
          const t = Math.min(1, (now - began) / 360);
          write(start + (target - start) * (1 - Math.pow(1 - t, 3)));
          pageFrame = t < 1 ? requestAnimationFrame(animate) : 0;
        };
        pageFrame = requestAnimationFrame(animate);
      });
    }
  }

  function makeCopy(source) {
    const copy = source.cloneNode(true);
    copy.classList.add('creator-carousel-copy');
    copy.inert = true;
    copy.setAttribute('aria-hidden', 'true');
    for (const element of [copy, ...copy.querySelectorAll('*')]) {
      element.removeAttribute('id');
      element.removeAttribute('data-node-id');
      if (element.matches('a,button,input,select,textarea,[tabindex]')) element.tabIndex = -1;
      if (element.matches('img')) element.loading = 'eager';
    }
    copies.push({ copy, source });
    return copy;
  }

  function write(value, normalize = true) {
    if (isPosts || compact) { viewport.scrollLeft = value; return; }
    position = normalize && !focused() ? origin + modulo(value - origin, cycle) : value;
    viewport.scrollLeft = position;
    expectedScroll = viewport.scrollLeft;
  }

  function rebuild() {
    if (destroyed) return;
    if (isPosts) { updatePostEdges(); return; }
    let phase = initialized && cycle ? modulo(viewport.scrollLeft - origin, cycle) / cycle : null;
    if (paged) {
      cancelAnimationFrame(pageFrame);
      pageFrame = 0;
      const index = compact ? stops.indexOf(nearestStop(viewport.scrollLeft))
        : cycle ? Math.round(modulo(position - origin, cycle) / cycle * originals.length) % originals.length : 0;
      compact = true;
      endPointer(null);
      copies.splice(0).forEach(({ copy }) => copy.remove());
      origin = position = 0;
      expectedScroll = null;
      initialized = false;
      if (compact) {
        // Creator cards form a finite row at every width. Include the last partial stride.
        cycle = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        stops = [...new Set(originals.map(card => Math.min(cycle, card.offsetLeft - originals[0].offsetLeft)))];
        viewport.classList.toggle('creator-carousel', cycle > 0);
        viewport.scrollLeft = stops[Math.min(index, stops.length - 1)] ?? 0;
        updateCreatorEdges();
        return;
      }
      updateCreatorEdges();
      phase = index / originals.length;
    }
    const focus = focused() ? document.activeElement : null;
    const focusX = focus?.getBoundingClientRect().left;
    copies.splice(0).forEach(({ copy }) => copy.remove());
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    // Measure the original row in layout pixels, independent of its entrance transform.
    if (!viewport.clientWidth || track.scrollWidth <= viewport.clientWidth + 1) {
      cycle = origin = position = firstReveal = 0;
      expectedScroll = null;
      initialized = scrolling = false;
      clearTimeout(scrollTimer);
      endPointer(null);
      viewport.classList.remove('creator-carousel', 'creator-carousel-copy-action');
      viewport.scrollLeft = 0;
      return;
    }
    viewport.classList.add('creator-carousel');
    cycle = parseFloat(getComputedStyle(track).width) + gap;
    const sets = Math.max(1, Math.ceil(viewport.clientWidth / cycle));
    const before = document.createDocumentFragment(), after = document.createDocumentFragment();
    for (let set = 0; set < sets; set++) {
      originals.forEach(card => before.append(makeCopy(card)));
      originals.forEach(card => after.append(makeCopy(card)));
    }
    track.prepend(before);
    track.append(after);
    origin = sets * cycle;
    const start = viewport.dataset.carouselAlign === 'center' ? Math.max(0,(cycle-gap-viewport.clientWidth)/2) : initialPhase;
    write(origin + (phase === null ? modulo(start, cycle) : phase * cycle), false);
    if (focus) write(viewport.scrollLeft + focus.getBoundingClientRect().left - focusX, false);
    initialized = true;
    sync();
  }

  function tick(time) {
    frame = 0;
    if (!canRun()) return;
    // Counter-scroll against the resource cards below; hover still pauses this row.
    if (!firstReveal) firstReveal = time;
    if (lastTime && time - firstReveal > 3000) write(position - SPEED * Math.min(time - lastTime, 50) / 1000);
    lastTime = time;
    frame = requestAnimationFrame(tick);
  }

  function canRun() {
    return !isPosts && !paged && !destroyed && cycle > 0 && visible && !document.hidden && !reduced.matches &&
      !hovering && !pressed && !scrolling && !focused();
  }

  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    if (canRun()) {
      position = viewport.scrollLeft;
      frame = requestAnimationFrame(tick);
    }
  }

  function copyButtonAt(event) {
    if (isPosts) return;
    return copies.find(({ copy }) => {
      const rect = copy.querySelector('.l-creator-follow')?.getBoundingClientRect();
      return rect && event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
    });
  }

  function endPointer(event, clearHover = false) {
    if (event && activePointerId !== null && event.pointerId !== activePointerId) return;
    const pointerId = activePointerId;
    const target = compact && drag?.moved && event?.type === 'pointerup' ? nearestStop(viewport.scrollLeft) : null;
    if (drag?.moved) suppressClickUntil = performance.now() + 400;
    drag = null;
    activePointerId = null;
    pressed = false;
    viewport.classList.remove('creator-carousel-dragging');
    if (target !== null) settle(target);
    if (pointerId !== null && viewport.hasPointerCapture?.(pointerId)) viewport.releasePointerCapture(pointerId);
    if (clearHover) hovering = false;
    else if (event && event.pointerType !== 'touch') {
      const rect = viewport.getBoundingClientRect();
      hovering = event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
    }
    sync();
  }

  on(viewport, 'pointerenter', event => { if (event.pointerType !== 'touch') { hovering = true; sync(); } });
  on(viewport, 'pointerleave', event => { if (event.pointerType !== 'touch') { hovering = false; sync(); } });
  on(viewport, 'pointerdown', event => {
    if ((isPosts ? viewport.scrollWidth <= viewport.clientWidth : !cycle) || event.isPrimary === false || (event.pointerType !== 'touch' && event.button !== 0)) return;
    activePointerId = event.pointerId;
    pressed = true;
    suppressClickUntil = 0;
    // Only the compact creator strip handles horizontal touch drags itself.
    drag = event.pointerType === 'touch' && !compact ? null : {
      pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, lastX: event.clientX, moved: false
    };
    sync();
  });
  on(window, 'pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.moved) {
      const dx = Math.abs(event.clientX - drag.startX);
      if (compact && event.pointerType === 'touch' && Math.abs(event.clientY - drag.startY) > Math.max(DRAG_THRESHOLD, dx)) {
        endPointer(event, true);
        return;
      }
      if (dx < DRAG_THRESHOLD) return;
      drag.moved = true;
      viewport.classList.add('creator-carousel-dragging');
      viewport.classList.remove('creator-carousel-copy-action');
      // Capture only after a drag starts, so ordinary follow-button clicks keep
      // their original target and browser focus behavior.
      viewport.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    write(viewport.scrollLeft - (event.clientX - drag.lastX));
    drag.lastX = event.clientX;
  }, { passive: false });
  on(window, 'pointerup', event => { if (activePointerId !== null) endPointer(event); });
  on(window, 'pointercancel', event => { if (activePointerId !== null) endPointer(event); });
  on(viewport, 'lostpointercapture', event => { if (activePointerId !== null && (!compact || event.target === viewport)) endPointer(event); });
  on(window, 'blur', () => endPointer(null, true));
  on(viewport, 'dragstart', event => event.preventDefault());
  on(viewport, 'click', event => {
    if (event.detail === 0 || performance.now() >= suppressClickUntil) return;
    suppressClickUntil = 0;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });
  on(viewport, 'focusin', sync);
  on(viewport, 'focusout', () => queueMicrotask(sync));
  on(viewport, 'scroll', () => {
    if (isPosts) { updatePostEdges(); return; }
    if (compact) { updateCreatorEdges(); return; }
    if (!cycle) return;
    const current = viewport.scrollLeft;
    if (expectedScroll !== null && Math.abs(current - expectedScroll) < 1) {
      expectedScroll = null;
      return;
    }
    expectedScroll = null;
    position = current;
    // Browser focus scrolling must keep the real, focused button in view.
    if (!focused() && (current < origin || current >= origin + cycle)) write(current);
    scrolling = true;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { scrolling = false; sync(); }, 180);
    sync();
  }, { passive: true });
  on(viewport, 'pointermove', event => {
    viewport.classList.toggle('creator-carousel-copy-action', !drag?.moved && !!copyButtonAt(event));
  }, { passive: true });
  on(viewport, 'click', event => {
    const match = copyButtonAt(event);
    if (!match || event.target.closest?.('.l-creator-follow')) return;
    const button = match.source.querySelector('.l-creator-follow');
    if (!button || button.disabled) return;
    // Move the equivalent real card beneath the pointer before using its existing
    // action. A dialog can then safely restore focus to the visible real button.
    write(viewport.scrollLeft + match.source.getBoundingClientRect().left - match.copy.getBoundingClientRect().left, false);
    button.click();
  });
  on(document, 'visibilitychange', () => { if (document.hidden) endPointer(null, true); else sync(); });
  on(reduced, 'change', sync);

  const section = viewport.closest('.l-creators-leaderboard');
  const rankButton = section?.querySelector('.l-creator-leaderboard-rank');

  // Keep one disclosure, including its expanded state and keyboard handling.
  const rankEntry = rankButton?.closest('.l-creator-rank-entry');
  const rankHome = rankEntry?.parentElement;
  const workshopIntro = section?.closest('.c-creation-hub')?.querySelector('.c-workshop-heading');
  if (rankEntry && workshopIntro) {
    const desktop = matchMedia('(min-width:834px)');
    const positionRank = () => (desktop.matches ? workshopIntro : rankHome).append(rankEntry);
    on(desktop, 'change', positionRank);
    positionRank();
  }
  const disposeIncome = setupIncomeDialog(rankButton);

  const intersection = new IntersectionObserver(entries => {
    visible = entries[0]?.isIntersecting ?? false;
    sync();
  }, { threshold: 0 });
  intersection.observe(viewport);
  if (paged) on(narrow, 'change', rebuild);
  const resize = new ResizeObserver(rebuild);
  resize.observe(viewport);
  originals.forEach(card => resize.observe(card));
  // Copies are only visual mirrors; the original action and its live state remain
  // authoritative. Observe originals only so updates cannot recurse through copies.
  const mutations = new MutationObserver(rebuild);
  // Entrance animations write style/class every frame. Rebuilding clones in
  // response would trigger the grid's childList observer and restart the cycle.
  const contentChanges = {
    childList: true, characterData: true, subtree: true,
    attributeFilter: ['src', 'srcset', 'alt', 'href', 'title', 'aria-label', 'aria-pressed', 'disabled']
  };
  originals.forEach(card => mutations.observe(card, contentChanges));
  rebuild();

  const cleanup = () => {
    destroyed = true;
    cancelAnimationFrame(pageFrame);
    if (shell) { shell.before(viewport); shell.remove(); }
    endPointer(null, true);
    suppressClickUntil = 0;
    controller.abort();
    cancelAnimationFrame(frame);
    clearTimeout(scrollTimer);
    disposeIncome();
    if (rankHome && rankEntry.parentElement !== rankHome) rankHome.append(rankEntry);
    intersection.disconnect();
    resize.disconnect();
    mutations.disconnect();
    copies.forEach(({ copy }) => copy.remove());
    viewport.classList.remove('creator-carousel', 'creator-carousel-copy-action', 'creator-carousel-dragging');
    viewport.scrollLeft = 0;
    delete viewport._creatorCarouselCleanup;
  };
  viewport._creatorCarouselCleanup = cleanup;
  return cleanup;
}

