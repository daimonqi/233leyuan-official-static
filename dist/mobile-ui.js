// Disable pointer-hover presentation by viewport, including desktop emulation.
(() => {
  const mobile = matchMedia('(width < 744px)');
  function sync() {
    document.documentElement.toggleAttribute('data-mobile-ui',mobile.matches);
    if (mobile.matches) {
      document.querySelectorAll('.nav-item,.i-preview-host').forEach(el=>el.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'})));
      document.querySelectorAll('.i-preview-video').forEach(video=>{video.pause();video.classList.remove('i-preview-playing');});
    }
  }
  mobile.addEventListener('change',sync);
  sync();
})();
