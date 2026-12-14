// A cancellable paint gate shared by entrance animations; no global loading mask.
export function waitForMotionReady({ signal, fontTimeoutMs = 1800 } = {}) {
  return new Promise(resolve => {
    let settled = false;
    let fontsReady = false;
    let firstFrame = 0;
    let secondFrame = 0;
    let fontTimer = 0;
    const cancelFrames = () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      firstFrame = secondFrame = 0;
    };
    const finish = value => {
      if (settled) return;
      settled = true;
      cancelFrames();
      clearTimeout(fontTimer);
      document.removeEventListener('visibilitychange', visibilityChanged);
      signal?.removeEventListener('abort', aborted);
      resolve(value);
    };
    const aborted = () => finish(false);
    function schedulePaint() {
      if (settled || !fontsReady || document.hidden || firstFrame || secondFrame) return;
      firstFrame = requestAnimationFrame(() => {
        firstFrame = 0;
        if (settled || document.hidden) return;
        secondFrame = requestAnimationFrame(() => {
          secondFrame = 0;
          if (!settled && !document.hidden) finish(true);
        });
      });
    }
    function visibilityChanged() {
      if (document.hidden) cancelFrames();
      else schedulePaint();
    }
    function fontsSettled() {
      if (settled || fontsReady) return;
      fontsReady = true;
      clearTimeout(fontTimer);
      schedulePaint();
    }
    if (signal?.aborted) { finish(false); return; }
    signal?.addEventListener('abort', aborted, { once:true });
    document.addEventListener('visibilitychange', visibilityChanged);
    fontTimer = setTimeout(fontsSettled, Math.max(0, fontTimeoutMs));
    Promise.resolve(document.fonts?.ready).then(fontsSettled, fontsSettled);
  });
}
