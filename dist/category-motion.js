// Pointer-driven depth for the existing six category sprites.
// All layout, artwork, selected borders and text remain in their original layers.
let previousCleanup;

export function setupCategoryMotion() {
  previousCleanup?.();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)');
  const rest = [0, 0, 0, 0, 1]; // rotateX, rotateY, depth, lift, scale
  const states = [];
  const removeListeners = [];
  let frame = 0;
  let lastTime = 0;
  let disposed = false;

  const allowed = () => !disposed && !document.hidden && !reduceMotion.matches && !coarsePointer.matches;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  function listen(target, name, handler, options) {
    target.addEventListener(name, handler, options);
    removeListeners.push(() => target.removeEventListener(name, handler, options));
  }

  function paint(state) {
    const [x, y, depth, lift, scale] = state.value;
    state.layer.style.transform = `translateY(${lift.toFixed(3)}px) rotateX(${x.toFixed(3)}deg) rotateY(${y.toFixed(3)}deg) translateZ(${depth.toFixed(3)}px) scale(${scale.toFixed(5)})`;
  }

  function stopIfIdle() {
    if (states.some(state => state.running)) return;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }

  function reset(state) {
    state.hovered = false;
    state.running = false;
    state.value = [...rest];
    state.target = [...rest];
    state.velocity.fill(0);
    state.layer.style.removeProperty('transform');
    state.layer.classList.remove('u-category-motion-running');
  }

  function resetAll() {
    states.forEach(reset);
    stopIfIdle();
  }

  function tick(now) {
    frame = 0;
    if (!allowed()) {
      resetAll();
      return;
    }
    const dt = lastTime ? clamp((now - lastTime) / 1000, 0.001, 1 / 30) : 1 / 60;
    lastTime = now;

    for (const state of states) {
      if (!state.running) continue;
      if (!state.visible) {
        reset(state);
        continue;
      }
      let settled = true;
      for (let i = 0; i < rest.length; i++) {
        const displacement = state.target[i] - state.value[i];
        // A damped spring gives a small entry bounce and a gentle return.
        state.velocity[i] += (220 * displacement - 24 * state.velocity[i]) * dt;
        state.value[i] += state.velocity[i] * dt;
        const tolerance = i === 4 ? 0.00015 : 0.015;
        if (Math.abs(displacement) > tolerance || Math.abs(state.velocity[i]) > tolerance * 8) settled = false;
      }
      // A hard deadline also prevents a background animation from lingering.
      if (settled || now - state.started > 1800) {
        state.value = [...state.target];
        state.velocity.fill(0);
        state.running = false;
        state.layer.classList.remove('u-category-motion-running');
      }
      if (!state.running && !state.hovered) state.layer.style.removeProperty('transform');
      else paint(state);
    }

    if (states.some(state => state.running)) frame = requestAnimationFrame(tick);
    else lastTime = 0;
  }

  function animate(state) {
    if (!allowed() || !state.visible) return;
    state.running = true;
    state.started = performance.now();
    state.layer.classList.add('u-category-motion-running');
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function pointToward(state, event) {
    const rect = state.card.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / Math.max(rect.width, 1) * 2 - 1, -1, 1);
    const y = clamp((event.clientY - rect.top) / Math.max(rect.height, 1) * 2 - 1, -1, 1);
    state.target = [-y * 7.5, x * 10, 8, -2.5, 1.035];
  }

  for (const card of document.querySelectorAll('.u-category')) {
    const sprite = card.querySelector('.u-category-sprite');
    const layer = sprite?.querySelector('.u-category-sprite-motion');
    if (!sprite || !layer) continue;
    const rect = card.getBoundingClientRect();
    const state = {
      card, sprite, layer,
      value: [...rest], target: [...rest], velocity: [0, 0, 0, 0, 0],
      visible: rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth,
      hovered: false, running: false, started: 0
    };
    states.push(state);
    sprite.setAttribute('data-category-motion', '');

    listen(card, 'pointerenter', event => {
      if (event.pointerType === 'touch' || !allowed() || !state.visible) return;
      state.hovered = true;
      pointToward(state, event);
      // One modest impulse on entry; pointer movement never adds extra bounces.
      state.velocity[3] = -26;
      state.velocity[2] = 40;
      state.velocity[4] = 0.12;
      animate(state);
    }, { passive: true });

    listen(card, 'pointermove', event => {
      if (!state.hovered || event.pointerType === 'touch' || !allowed() || !state.visible) return;
      pointToward(state, event);
      animate(state);
    }, { passive: true });

    const leave = () => {
      if (!state.hovered) return;
      state.hovered = false;
      state.target = [...rest];
      if (allowed() && state.visible) animate(state);
      else { reset(state); stopIfIdle(); }
    };
    listen(card, 'pointerleave', leave, { passive: true });
    listen(card, 'pointercancel', leave, { passive: true });
  }

  const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entries => {
        for (const entry of entries) {
          const state = states.find(item => item.card === entry.target);
          if (!state) continue;
          state.visible = entry.isIntersecting;
          if (!state.visible) reset(state);
        }
        stopIfIdle();
      }, { threshold: 0 })
    : null;
  states.forEach(state => observer?.observe(state.card));

  // Unsupported intersection observation falls back to event-driven visibility.
  if (!observer) {
    const updateVisibility = () => {
      for (const state of states) {
        const rect = state.card.getBoundingClientRect();
        state.visible = rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
        if (!state.visible) reset(state);
      }
      stopIfIdle();
    };
    listen(window, 'scroll', updateVisibility, { passive: true });
    listen(window, 'resize', updateVisibility, { passive: true });
  }

  listen(document, 'visibilitychange', () => { if (document.hidden) resetAll(); });
  listen(window, 'blur', resetAll);
  listen(reduceMotion, 'change', resetAll);
  listen(coarsePointer, 'change', resetAll);

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    resetAll();
    observer?.disconnect();
    removeListeners.forEach(remove => remove());
    states.forEach(state => state.sprite.removeAttribute('data-category-motion'));
    if (previousCleanup === cleanup) previousCleanup = undefined;
  };
  previousCleanup = cleanup;
  return cleanup;
}
