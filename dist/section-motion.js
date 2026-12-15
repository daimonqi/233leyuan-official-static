// Progressive enhancement: content stays visible until fonts and a visible paint are ready.
import { waitForMotionReady } from './motion-ready.js';
let previousCleanup;

function setupFooterGlow(root, signal) {
  const footer = root.ownerDocument.querySelector('.home-footer');
  const legal = footer?.querySelector('.hf-legal');
  if (!legal) return;

  // Reveal near the page end, and rearm only after the whole footer leaves view.
  footer.classList.add('glow-pending');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === legal && entry.isIntersecting) footer.classList.remove('glow-pending');
      if (entry.target === footer && !entry.isIntersecting) footer.classList.add('glow-pending');
    }
  });
  observer.observe(footer);
  observer.observe(legal);
  signal.addEventListener('abort', () => {
    observer.disconnect();
    footer.classList.remove('glow-pending');
  });
}

export function setupSectionMotion(root = document.querySelector('#main')) {
  previousCleanup?.();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce), (width < 834px)');
  if (!root || reducedMotion.matches || !window.IntersectionObserver ||
      !Element.prototype.animate || !CSS.supports('translate', '0 1px')) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const records = [];
  const claimed = new Set();
  const ease = 'cubic-bezier(.25,1,.5,1)';
  let observer;
  let scrollFrame = 0;
  let disposed = false;
  let ready = false;
  let resumeGate;
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', { granularity:'grapheme' }) : null;

  function splitHeading(heading) {
    const originalLabel = heading.getAttribute('aria-label');
    heading.setAttribute('aria-label', originalLabel || heading.textContent);
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    const characters = [];
    const replacements = [];
    for (const text of textNodes) {
      const values = segmenter ? [...segmenter.segment(text.data)].map(item => item.segment) : Array.from(text.data);
      const fragment = document.createDocumentFragment();
      const inserted = [];
      for (const value of values) {
        const node = /\s/u.test(value) ? document.createTextNode(value) : document.createElement('span');
        if (node instanceof HTMLElement) {
          node.className = 'sm-char';
          node.textContent = value;
          node.setAttribute('aria-hidden', 'true');
          characters.push(node);
        }
        inserted.push(node);
        fragment.append(node);
      }
      if (inserted.length) { text.replaceWith(fragment); replacements.push({ text, inserted }); }
    }
    return {
      characters,
      restore() {
        for (const { text, inserted } of replacements) {
          inserted[0].replaceWith(text);
          inserted.slice(1).forEach(node => node.remove());
        }
        if (originalLabel === null) heading.removeAttribute('aria-label');
        else heading.setAttribute('aria-label', originalLabel);
      }
    };
  }

  function add(selector, type = 'title') {
    root.querySelectorAll(selector).forEach(anchor => {
      if (claimed.has(anchor)) return;
      claimed.add(anchor);
      const heading = type === 'characters' ? splitHeading(anchor) : null;
      const parts = heading ? heading.characters : [anchor];
      const opacity = parts.map(part => getComputedStyle(part).opacity);
      records.push({ anchor, parts, opacity, type, restore:heading?.restore, animations:[], started:false, done:false });
    });
  }

  function finish(record) {
    if (record.done) return;
    record.done = true;
    observer?.unobserve(record.anchor);
    record.parts.forEach(part => part.classList.remove('sm-item', 'sm-pending', 'sm-entering', 'sm-media'));
    record.animations.forEach(animation => animation.cancel());
    record.animations.length = 0;
    record.restore?.();
  }

  function enter(record, immediate = false) {
    if (record.done) return;
    if (immediate || reducedMotion.matches) { finish(record); return; }
    if (!ready || document.hidden) return;
    if (record.started) return;
    record.started = true;
    observer?.unobserve(record.anchor);
    const duration = record.type === 'characters' ? 500 : record.type === 'media' ? 1000 : 660;
    const stagger = Math.min(30, 420 / Math.max(1, record.parts.length - 1));
    try {
      record.parts.forEach((part, index) => {
        const distance = getComputedStyle(part).getPropertyValue('--sm-distance').trim() || '20px';
        const offset = record.type === 'characters' ? index * stagger : 0;
        const opacityDelay = offset + (record.type === 'body' || record.type === 'content' ? 100 : record.type === 'cta' ? 200 : 0);
        const translateDelay = offset + (record.type === 'body' || record.type === 'content' ? 160 : record.type === 'cta' ? 320 : 0);
        part.classList.remove('sm-pending');
        part.classList.add('sm-entering');
        record.animations.push(
          part.animate([{ opacity:0 }, { opacity:record.opacity[index] }], { duration, delay:opacityDelay, easing:ease, fill:'both' }),
          part.animate([{ translate:`0 ${distance}` }, { translate:'0 0' }], { duration, delay:translateDelay, easing:ease, fill:'both' })
        );
      });
      watchCompletion(record);
    } catch { finish(record); }
  }

  function watchCompletion(record) {
    Promise.all(record.animations.map(animation => animation.finished.catch(() => {}))).then(() => {
      if (record.done) return;
      if (document.hidden) { record.replayOnVisible = true; return; }
      finish(record);
    });
  }

  function isVisible(record) {
    const rect = record.anchor.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }

  function showRelated(target, immediate = false) {
    if (!(target instanceof Element)) return;
    const broadTarget = target === root || target.contains(root);
    records.forEach(record => {
      if (!record.anchor.contains(target) && !target.contains(record.anchor)) return;
      if (broadTarget && !isVisible(record)) return;
      record.requested = true;
      if (immediate || isVisible(record)) enter(record, immediate);
    });
  }

  function showHashTarget() {
    if (!location.hash) return;
    try { showRelated(document.getElementById(decodeURIComponent(location.hash.slice(1)))); } catch { /* Ignore malformed external hashes. */ }
  }

  function observePending() {
    observer?.disconnect();
    if (disposed || !ready || document.hidden) return;
    // Begin as soon as content enters the actual viewport, including its lower edge.
    observer = new IntersectionObserver(entries => {
      if (document.hidden) return;
      for (const entry of entries) {
        const record = records.find(item => item.anchor === entry.target);
        if (!record) continue;
        if (entry.isIntersecting) enter(record);
        else if (entry.boundingClientRect.bottom <= 0) enter(record, true);
      }
    }, { rootMargin:'0px', threshold:0 });
    records.filter(record => !record.started && !record.done).forEach(record => observer.observe(record.anchor));
  }

  function scrollSafety() {
    scrollFrame = 0;
    if (disposed || !ready || document.hidden) return;
    records.forEach(record => {
      if (record.done) return;
      const rect = record.anchor.getBoundingClientRect();
      if (rect.bottom <= 0) enter(record, true);
      else if (rect.top < window.innerHeight && rect.bottom > 0) enter(record);
    });
  }

  function enterVisible() {
    records.forEach(record => { if (!record.done && isVisible(record)) enter(record); });
    showHashTarget();
    scrollSafety();
  }

  function visibilityChanged() {
    resumeGate?.abort();
    if (document.hidden) {
      observer?.disconnect();
      records.forEach(record => {
        if (!record.done) record.animations.forEach(animation => animation.pause());
      });
      return;
    }
    if (!ready) return; // The initial paint gate already waits for visibility.
    resumeGate = new AbortController();
    waitForMotionReady({ signal:resumeGate.signal }).then(ok => {
      if (!ok || disposed || document.hidden) return;
      records.forEach(record => {
        if (record.done || !record.started) return;
        record.animations.forEach(animation => {
          if (record.replayOnVisible) animation.currentTime = 0;
          animation.play();
        });
        record.replayOnVisible = false;
        watchCompletion(record);
      });
      observePending();
      enterVisible();
    }).catch(cleanup);
  }

  function cleanup() {
    disposed = true;
    controller.abort();
    resumeGate?.abort();
    observer?.disconnect();
    cancelAnimationFrame(scrollFrame);
    records.forEach(finish);
    if (previousCleanup === cleanup) previousCleanup = undefined;
  }

  try {
    setupFooterGlow(root, signal);
    add('.rank-desktop > h2,.rank-board-head');
    add('.rank-tab-bar,.rank-board > .rank-all', 'content');
    add('.landing-copy h1,.c-workshop-heading h2,.c-ai-heading h2,.l-creators-title h2,.c-footer-copy h2', 'characters');
    add('.landing-copy>p,.landing-community,.c-workshop-heading>p,.c-ai-heading>p,.l-creators-header>p,.c-footer-copy>div>p', 'body');
    add('.c-ai-create,.c-footer-actions', 'cta');
    add('.c-ai-composer,.c-footer-showcase', 'media');
    add('.u-popular>h2,.recommendation>.u-heading,.l-themed-section>.l-heading,.l-creator-leaderboard-heading,.home-news>h2');
    add('.u-discovery>.u-category-track', 'content');
    root.addEventListener('focusin', event => showRelated(event.target, true), { capture:true, signal });
    root.addEventListener('pointerdown', event => showRelated(event.target), { capture:true, signal });
    document.addEventListener('click', event => {
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      try { showRelated(document.getElementById(decodeURIComponent(link.hash.slice(1)))); } catch { /* Invalid hashes are not motion targets. */ }
    }, { capture:true, signal });
    window.addEventListener('hashchange', showHashTarget, { signal });
    window.addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(scrollSafety); }, { passive:true, signal });
    window.addEventListener('resize', observePending, { passive:true, signal });
    document.addEventListener('visibilitychange', visibilityChanged, { signal });
    reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) records.forEach(finish); }, { signal });
    if (root.contains(document.activeElement)) showRelated(document.activeElement, true);
    waitForMotionReady({ signal }).then(ok => {
      if (!ok || disposed) return;
      ready = true;
      // Keep the waiting page visible; conceal only when entrance playback can begin.
      records.filter(record => !record.done).forEach(record => record.parts.forEach(part => {
        part.classList.add('sm-item', 'sm-pending');
        if (record.type === 'media') part.classList.add('sm-media');
      }));
      observePending();
      enterVisible();
    }).catch(cleanup);
  } catch {
    cleanup();
    return () => {};
  }
  previousCleanup = cleanup;
  return cleanup;
}

