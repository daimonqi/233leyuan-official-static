// Preserve each cover's geometry while its real image downloads and decodes.
const coverSelector = 'img.landing-game-cover, img.u-hero-cover, img.u-trending-poster, img.u-discovery-poster, img.l-game-cover, img.l-overseas-cover, img.s-cover, .e-cover > img';

export function setupMediaLoading(root) {
  const tracked = new WeakSet();
  let disposed = false;

  function track(image) {
    if (tracked.has(image)) return;
    tracked.add(image);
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
      if (failed) {
        host.classList.add('media-unavailable');
        placeholder.textContent = '封面暂不可用';
      } else placeholder.remove();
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
    if (node.matches(coverSelector)) track(node);
    node.querySelectorAll(coverSelector).forEach(track);
  }
  scan(root);
  // Calendar filtering and any subsequently inserted game cards use the same state.
  const observer = new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(scan);
  });
  observer.observe(root, { childList: true, subtree: true });
  return () => { disposed = true; observer.disconnect(); };
}
