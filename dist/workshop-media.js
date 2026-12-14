import { createAICreationClock, setupAICreationMotion } from './ai-creation-motion.js';
import { workshopVideos } from './workshop-video-data.js';

// Reuse the approved creation sequence as a passive preview inside a card link.
// No duplicate form controls, IDs, or focus targets are introduced into the row.
function passiveComposer(source) {
  const stage = source.cloneNode(true);
  stage.querySelectorAll('.c-ai-attachment,.c-ai-mode-menu,.c-ai-feedback,label,input').forEach(node => node.remove());
  stage.querySelectorAll('form,button,textarea').forEach(node => {
    const replacement = document.createElement(node.matches('form') ? 'div' : 'span');
    for (const { name, value } of node.attributes) {
      if (name === 'class' || name === 'style' || name.startsWith('data-ai-')) replacement.setAttribute(name, value);
    }
    if (node.matches('textarea')) replacement.textContent = node.placeholder;
    else replacement.append(...node.childNodes);
    node.replaceWith(replacement);
  });
  stage.querySelectorAll('[id],[for],[aria-describedby],[aria-controls]').forEach(node => {
    ['id','for','aria-describedby','aria-controls'].forEach(name => node.removeAttribute(name));
  });
  return stage;
}

export function setupWorkshopMedia(viewport, { signal, composer, videoSources = workshopVideos } = {}) {
  if (!viewport) return () => {};
  const track = viewport.querySelector('.c-workshop-track');
  if (!track) return () => {};
  const controller = new AbortController();
  const on = (node, name, handler, options = {}) => node?.addEventListener(name, handler, { ...options, signal:controller.signal });
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (width < 744px)');
  const groupClock = createAICreationClock();
  const originals = [...track.querySelectorAll('.c-resource-card:not(.c-resource-copy)')];
  const demoTemplate = composer && passiveComposer(composer);
  const demos = new Map();
  const players = new Map();
  const positions = new Map();
  let dialogOpen = false, disposed = false;

  function pause(player) {
    if (!player.playing) return;
    player.playing = false;
    player.ticket++;
    if (!player.failed && player.video.readyState >= 1) {
      positions.set(player.source, player.video.currentTime);
    }
    player.video.pause();
    player.card.classList.remove('is-video-playing');
  }
  function play(player) {
    if (player.playing || player.failed) return;
    player.playing = true;
    const ticket = ++player.ticket;
    const video = player.video;
    if (!video.hasAttribute('src')) video.src = player.source;
    // Continue a game at the same frame when the loop wraps to its replica.
    const resumeAt = positions.get(player.source) || 0;
    if (Math.abs(video.currentTime - resumeAt) > .05) video.currentTime = resumeAt;
    video.play().then(() => {
      if (ticket === player.ticket && player.playing) player.card.classList.add('is-video-playing');
    }).catch(() => {
      if (ticket === player.ticket) pause(player);
    });
  }
  function refresh() {
    const enabled = !disposed && !document.hidden && !dialogOpen && !reduced.matches;
    // Save outgoing positions first, independent of observer entry order.
    for (const player of players.values()) if (!enabled || !player.visible) pause(player);
    if (enabled) for (const player of players.values()) if (player.visible) play(player);
  }
  const intersection = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const player = players.get(entry.target.closest('.c-resource-card'));
      if (player) player.visible = entry.isIntersecting && entry.intersectionRatio > 0;
    }
    refresh();
  }, { threshold: [0, .001] });
  function removePlayer(player) {
    intersection.unobserve(player.art);
    pause(player);
    player.events.abort();
    player.video.removeAttribute('src');
    player.video.load();
    player.video.remove();
    player.card.classList.remove('is-video-playing');
  }
  function rebuild() {
    for (const [card, demo] of demos) if (!track.contains(card)) { demo.cleanup(); demos.delete(card); }
    for (const [card, player] of players) if (!track.contains(card)) { removePlayer(player); players.delete(card); }
    for (const card of track.querySelectorAll('.c-resource-card')) {
      const art = card.querySelector('.c-resource-art');
      if (!art) continue;
      if (card.matches('.c-resource-creation') && demoTemplate && !demos.has(card)) {
        // A carousel rebuild may copy mounted markup. Replace it with fresh state.
        art.querySelector('.c-workshop-ai-demo')?.remove();
        const mini = document.createElement('div');
        mini.className = 'c-ai c-workshop-ai-demo';
        mini.setAttribute('aria-hidden', 'true');
        mini.inert = true;
        mini.append(demoTemplate.cloneNode(true));
        art.append(mini);
        demos.set(card, setupAICreationMotion(mini, {
          signal:controller.signal, passive:true, visibilityTarget:viewport, groupClock
        }));
      }
      const sourceCard = card.hasAttribute('data-resource-copy') ? originals[Number(card.dataset.resourceCopy)] : card;
      const source = videoSources[sourceCard?.dataset.gameId];
      if (!card.matches('.c-resource-game') || !source || players.has(card)) continue;
      card.classList.remove('is-video-playing');
      art.querySelector('.c-workshop-game-video')?.remove();
      const video = document.createElement('video');
      video.className = 'c-workshop-game-video';
      video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'none';
      video.setAttribute('aria-hidden', 'true');
      video.disablePictureInPicture = true;
      art.append(video);
      const player = { card, art, video, source, ticket:0, failed:false, playing:false, visible:false, events:new AbortController() };
      video.addEventListener('error', () => {
        player.failed = true;
        pause(player);
      }, { signal:player.events.signal });
      players.set(card, player);
      intersection.observe(art);
    }
    refresh();
  }
  const mutation = new MutationObserver(rebuild);
  mutation.observe(track, { childList:true });
  on(document, 'workshop-dialog-change', event => {
    dialogOpen = event.detail.open;
    refresh();
  });
  on(document, 'visibilitychange', refresh);
  on(reduced, 'change', refresh);
  rebuild();
  function cleanup() {
    if (disposed) return;
    disposed = true;
    mutation.disconnect(); intersection.disconnect();
    demos.forEach(demo => demo.cleanup()); demos.clear();
    players.forEach(removePlayer); players.clear();
    track.querySelectorAll('.c-workshop-ai-demo').forEach(node => node.remove());
    controller.abort();
  }
  on(signal, 'abort', cleanup, { once:true });
  return cleanup;
}

