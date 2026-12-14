let previousCleanup;

export function setupHeroMedia() {
  previousCleanup?.();
  const hero = document.querySelector('.u-hero');
  if (!hero) return () => {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const videos = [...hero.querySelectorAll('[data-hero-video]')].map(video => ({ video, failed:false, pending:false }));
  const removers = [];
  let disposed = false;
  let inView = false;
  let lastWidth = -1;

  const listen = (target, event, handler, options) => {
    target.addEventListener(event, handler, options);
    removers.push(() => target.removeEventListener(event, handler, options));
  };

  function updateScale() {
    const width = hero.getBoundingClientRect().width;
    if (width > 0 && Math.abs(width - lastWidth) > 0.01) {
      lastWidth = width;
      hero.style.setProperty('--hero-scale', String(width / 1552));
    }
  }

  const wantsPlayback = () => !disposed && inView && !document.hidden && !reduceMotion.matches;

  function syncPlayback() {
    const play = wantsPlayback();
    for (const state of videos) {
      const { video } = state;
      if (!play || state.failed) {
        video.pause();
        if (reduceMotion.matches || state.failed) video.classList.remove('u-video-visible');
        continue;
      }
      if (!video.paused || state.pending) continue;
      state.pending = true;
      Promise.resolve(video.play()).then(() => {
        state.pending = false;
        if (wantsPlayback() && !state.failed) video.classList.add('u-video-visible');
        else video.pause();
      }).catch(() => {
        // Autoplay denial or a paused pending play leaves the original poster intact.
        state.pending = false;
        if (video.paused) video.classList.remove('u-video-visible');
      });
    }
  }

  for (const state of videos) {
    const { video } = state;
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.loop = true;
    video.playsInline = true;
    listen(video, 'playing', () => {
      if (wantsPlayback() && !state.failed) video.classList.add('u-video-visible');
      else video.pause();
    });
    listen(video, 'canplay', syncPlayback);
    listen(video, 'error', () => {
      state.failed = true;
      state.pending = false;
      video.pause();
      video.classList.remove('u-video-visible');
    });
    for (const source of video.querySelectorAll('source')) {
      listen(source, 'error', () => {
        state.failed = true;
        video.pause();
        video.classList.remove('u-video-visible');
      });
    }
  }

  updateScale();
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(updateScale) : null;
  resizeObserver?.observe(hero);
  if (!resizeObserver) listen(window, 'resize', updateScale, { passive:true });

  function measureVisibility() {
    const rect = hero.getBoundingClientRect();
    inView = rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
    syncPlayback();
  }
  const intersectionObserver = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entries => {
        const entry = entries.find(item => item.target === hero);
        if (!entry) return;
        inView = entry.isIntersecting && entry.intersectionRatio > 0;
        syncPlayback();
      }, { threshold:0 })
    : null;
  intersectionObserver?.observe(hero);
  if (!intersectionObserver) {
    listen(window, 'scroll', measureVisibility, { passive:true });
    listen(window, 'resize', measureVisibility, { passive:true });
  }
  listen(document, 'visibilitychange', syncPlayback);
  listen(reduceMotion, 'change', syncPlayback);
  // Retry a blocked muted play when the user returns to the hero.
  listen(hero, 'pointerenter', syncPlayback, { passive:true });
  measureVisibility();

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    removers.forEach(remove => remove());
    videos.forEach(({video}) => { video.pause(); video.classList.remove('u-video-visible'); });
    if (previousCleanup === cleanup) previousCleanup = undefined;
  };
  previousCleanup = cleanup;
  return cleanup;
}
