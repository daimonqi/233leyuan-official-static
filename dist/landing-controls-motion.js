import { waitForMotionReady } from './motion-ready.js';

// One continuous Lusion-style wipe crosses the search field, gap, then create action.
// Reuse the live controls so docking, input composition and focus keep their state.
export function setupLandingControlsMotion() {
  const source = document.querySelector('.landing-search-actions');
  const controls = source ? [source.querySelector('.search-box'), source.querySelector('.landing-create')].filter(Boolean) : [];
  if (controls.length !== 2) return () => {};

  const direct = matchMedia('(prefers-reduced-motion: reduce), (max-width: 700px)');
  if (direct.matches || controls.some(control => control.contains(document.activeElement))) return () => {};

  const controller = new AbortController();
  const { signal } = controller;
  let observer;
  let relocationObserver;
  let finishTimer = 0;
  let readinessController;
  let inViewport = false;
  let started = false;
  let finished = false;

  function cancelReadiness() {
    readinessController?.abort();
    readinessController = null;
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(finishTimer);
    cancelReadiness();
    observer?.disconnect();
    relocationObserver?.disconnect();
    controller.abort();
    source.classList.remove('landing-controls-intro', 'landing-controls-revealing');
  }

  function resetPending() {
    if (finished) return;
    cancelReadiness();
    clearTimeout(finishTimer);
    finishTimer = 0;
    started = false;
    source.classList.remove('landing-controls-revealing');
  }

  function mustShowImmediately() {
    return direct.matches || controls.some(control => !source.contains(control) || control.contains(document.activeElement));
  }

  function start() {
    if (started || finished) return;
    if (mustShowImmediately()) { finish(); return; }
    if (document.hidden || !inViewport) return;
    started = true;
    source.classList.add('landing-controls-revealing');
    // A background tab must not consume the user's one visible entrance.
    finishTimer = setTimeout(() => {
      if (document.hidden) resetPending();
      else finish();
    }, 1100);
  }

  function requestStart() {
    if (started || finished) return;
    if (mustShowImmediately()) { finish(); return; }
    if (document.hidden || !inViewport) {
      cancelReadiness();
      return;
    }
    if (readinessController) return;
    const pending = new AbortController();
    readinessController = pending;
    // Share font readiness, visible-document gating and two painted frames
    // with the page's section entrances. Viewport and docking stay local.
    waitForMotionReady({ signal: pending.signal }).then(ready => {
      if (readinessController !== pending) return;
      readinessController = null;
      if (ready) start();
    }).catch(() => {
      if (readinessController === pending) finish();
    });
  }

  source.classList.add('landing-controls-intro');
  controls.forEach(control => {
    // Focusing a field must never wait for its decorative entrance to finish.
    control.addEventListener('focusin', finish, { signal });
  });

  const checkLocation = () => {
    if (controls.some(control => !source.contains(control))) finish();
  };
  window.addEventListener('search-layout-change', checkLocation, { signal });
  direct.addEventListener('change', () => { if (direct.matches) finish(); }, { signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) resetPending();
    else requestStart();
  }, { signal });
  // Docking moves these existing nodes. Observe only this small source slot.
  relocationObserver = new MutationObserver(checkLocation);
  relocationObserver.observe(source, { childList: true });

  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver(entries => {
      inViewport = entries[entries.length - 1].isIntersecting;
      requestStart();
    }, { threshold: 0 });
    observer.observe(source);
  } else {
    finish();
  }

  return finish;
}
