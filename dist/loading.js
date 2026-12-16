// Preserve each cover's geometry while its real image downloads and decodes.
const coverSelector = 'img.u-hero-cover, img.u-trending-poster, img.u-discovery-poster, img.l-game-cover, img.l-overseas-cover, img.s-cover, .e-cover > img';

export function setupMediaLoading(root) {
  const preview = new URLSearchParams(location.search).get('media') === 'failed';
  const icons = '.l-leaderboard-works > img,.rank-stack > img,img.u-main-game-icon,img.u-small-game-icon,img.daily-art,.daily-info > img';
  const covers = coverSelector + ',.hn-cover > img,.u-popular-cover > img,.rank-picture > img,.c-resource-game img.c-resource-cover,img.daily-wide,.c-footer-main > img,img.landing-game-cover,.c-footer-strip > img';
  const selector = icons + ',' + covers;
  const tracked = new WeakSet();
  let disposed = false;

  function track(image) {
    if (tracked.has(image)) return;
    const icon = image.matches(icons);
    const host = image.parentElement;
    if (!host) return;
    tracked.add(image);
    let simulated = preview;
    let panel;
    const displayOnly = image.matches('.c-footer-strip > img');
    function update() {
      if (disposed) return;
      const loaded = image.complete && image.naturalWidth > 0;
      const failed = simulated || (image.complete && !loaded);
      if (icon || displayOnly) {
        image.classList.toggle(displayOnly ? 'template-default' : 'game-icon-default', simulated || !loaded);
        return;
      }
      if (!failed) {
        panel?.remove();
        panel = null;
        host.classList.remove('game-cover-failed');
        image.classList.remove('game-cover-hidden');
        return;
      }
      if (panel) return;
      host.classList.add('game-cover-failed');
      image.classList.add('game-cover-hidden');
      panel = document.createElement('span');
      panel.className = 'game-cover-error';
      panel.textContent = '图片加载失败';
      const retry = document.createElement('span');
      retry.className = 'game-cover-retry';
      retry.setAttribute('role','button');
      retry.setAttribute('aria-label','重新加载图片');
      retry.tabIndex = 0;
      panel.prepend(retry);
      host.append(panel);
      function reload(event) {
        event.preventDefault();
        event.stopPropagation();
        simulated = false;
        if (!image.naturalWidth) {
          image.loading = 'eager';
          image.src = image.src;
        }
        update();
      }
      retry.addEventListener('click', reload);
      retry.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') reload(e);
      });
    }
    image.addEventListener('load', update);
    image.addEventListener('error', update);
    update();
    if (!preview && image.matches(coverSelector) && !image.complete) trackLoading(image);
  }

  function trackLoading(image) {

    const host = image.parentElement;
    if (!host) return;
    // A cached, decoded cover should appear immediately, without a forced delay.
    if (image.complete && image.naturalWidth > 0) return;
    const placeholder = document.createElement('span');
    placeholder.className = 'media-placeholder';
    placeholder.setAttribute('aria-hidden', 'true');
    host.classList.add('media-loading');
    host.setAttribute('aria-busy', 'true');
    host.append(placeholder);
    let settled = false;

    function finish(failed = false) {
      if (settled || disposed) return;
      settled = true;
      image.removeEventListener('load', ready);
      image.removeEventListener('error', failedImage);
      host.classList.remove('media-loading');
      host.setAttribute('aria-busy', 'false');
      placeholder.remove();
    }

    function ready() {
      // Keep the placeholder until pixels are ready, including async decoding.
      if (image.decode) image.decode().catch(() => {}).then(() => finish(!image.naturalWidth));
      else finish(!image.naturalWidth);
    }
    const failedImage = () => finish(true);
    image.addEventListener('load', ready, { once: true });
    image.addEventListener('error', failedImage, { once: true });
    if (image.complete) image.naturalWidth ? ready() : finish(true);
  }

  function scan(node) {
    if (!(node instanceof Element)) return;
    if (node.matches(selector)) track(node);
    node.querySelectorAll(selector).forEach(track);
  }
  scan(root);
  // Calendar filtering and any subsequently inserted game cards use the same state.
  const observer = new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(scan);
  });
  observer.observe(root, { childList: true, subtree: true });
  return () => { disposed = true; observer.disconnect(); };
}
