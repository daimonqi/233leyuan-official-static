import { waitForMotionReady } from './motion-ready.js';

const BASE_LOOP_MS = 41000;
const GENERATION_START = 4280;
const RESULT_START = 6600;
const RESULT_END = 7200;

// A shared clock survives carousel replica replacement. Repeated visibility
// notifications do not restart it, and an offscreen carousel retains its phase.
export function createAICreationClock({ now = () => performance.now() } = {}) {
  let elapsedMs = 0;
  let startedAt = null;
  return {
    read: () => elapsedMs + (startedAt === null ? 0 : Math.max(0, now() - startedAt)),
    setRunning(value) {
      if (Boolean(value) === (startedAt !== null)) return;
      if (value) startedAt = now();
      else { elapsedMs += Math.max(0, now() - startedAt); startedAt = null; }
    }
  };
}

// A freshly mounted or removed replica must not pause siblings that are ready.
const clockMembers = new WeakMap();
function setClockMember(clock, member, running, remove = false) {
  if (!clock) return;
  let members = clockMembers.get(clock);
  if (!members) { members = new Map(); clockMembers.set(clock, members); }
  if (remove) members.delete(member);
  else members.set(member, running);
  clock.setRunning([...members.values()].some(Boolean));
  if (!members.size) clockMembers.delete(clock);
}

// CSSAnimation.getKeyframes() can omit registered custom properties. Read those
// declarations from the same-origin stylesheet before extending a source loop.
function readCustomPropertyFrames(animationNames) {
  const result = new Map();
  const visited = new Set();
  function scanSheet(sheet) {
    if (!sheet || visited.has(sheet)) return;
    visited.add(sheet);
    try { scanRules(sheet.cssRules); } catch { /* Cross-origin sheets are unrelated to the local source timeline. */ }
  }
  function scanRules(rules) {
    for (const rule of rules || []) {
      if (rule.type === 7 && animationNames.has(rule.name)) {
        const frames = [];
        for (const frame of rule.cssRules) {
          const values = {};
          for (const property of frame.style) {
            if (property.startsWith('--')) values[property] = frame.style.getPropertyValue(property).trim();
          }
          for (const key of frame.keyText.split(',')) {
            const offset = key.trim() === 'from' ? 0 : key.trim() === 'to' ? 1 : parseFloat(key) / 100;
            if (Number.isFinite(offset)) frames.push({ offset, values });
          }
        }
        result.set(rule.name, frames);
      } else if (rule.styleSheet) scanSheet(rule.styleSheet);
      else if (rule.cssRules) scanRules(rule.cssRules);
    }
  }
  for (const sheet of document.styleSheets || []) scanSheet(sheet);
  return result;
}

export function setupAICreationMotion(section, { signal, feedback = () => {}, passive = false, visibilityTarget = null, groupClock = null } = {}) {
  if (!section) return { generating:()=>false, preview:()=>{}, stop:()=>{}, takeover:()=>{}, cleanup:()=>{} };
  const stage = section.querySelector('.c-ai-composer');
  const form = section.querySelector('.c-ai-form');
  const input = section.querySelector('.c-ai-prompt');
  const submit = section.querySelector('.c-ai-submit');
  const tools = section.querySelector('.c-ai-tools');
  const resultVideo = section.querySelector('.c-ai-result-video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const localSignal = controller.signal;
  let animations = [];
  let sourceFrames = new Map();
  let loopMs = BASE_LOOP_MS;
  let videoCycle = 0;
  let videoWanted = false;
  let videoAttempt = 0;
  let videoPending = false;
  let videoResetPending = false;
  let lastVideoDriftCheck = null;
  let mode = 'demo';
  let touched = false;
  let inView = false;
  let ready = false;
  let playing = false;
  let frame = 0;
  let disposed = false;
  let busy = false;
  const clockMember = {};
  const sharedClock = groupClock && typeof groupClock.read === 'function' && typeof groupClock.setRunning === 'function' ? groupClock : null;
  const usesSharedClock = () => sharedClock && mode === 'demo';
  const on = (node, name, handler, options = {}) => node?.addEventListener(name, handler, { ...options, signal:localSignal });
  const elapsed = () => usesSharedClock() ? sharedClock.read() : Number(animations[0]?.currentTime || 0);
  const clock = () => elapsed() % loopMs;

  function videoTimeForPhase() {
    const time = Math.max(0, clock() - RESULT_START) / 1000;
    const duration = resultVideo?.duration;
    return Number.isFinite(duration) && duration > 0 ? time % duration : time;
  }

  if (resultVideo) {
    resultVideo.muted = true;
    resultVideo.loop = true;
    resultVideo.playsInline = true;
  }
  function videoCanPlay() {
    return !disposed && ready && inView && !document.hidden && !reduced.matches &&
      (mode === 'result' || ((mode === 'demo' || mode === 'preview') && clock() >= RESULT_START));
  }
  function pauseResultVideo() {
    if (!resultVideo) return;
    if (videoWanted || videoPending || !resultVideo.paused) {
      videoAttempt++;
      videoWanted = videoPending = false;
      resultVideo.pause();
    }
  }
  function applyVideoReset() {
    if (!resultVideo || !videoResetPending) return;
    try {
      resultVideo.currentTime = usesSharedClock() ? videoTimeForPhase() : 0;
      if (resultVideo.readyState >= 1) videoResetPending = false;
    } catch { /* Metadata will retry a seek that is not available yet. */ }
  }
  function resetResultVideo() {
    if (!resultVideo) return;
    pauseResultVideo();
    videoResetPending = true;
    lastVideoDriftCheck = null;
    applyVideoReset();
  }
  function correctSharedVideoDrift() {
    if (!usesSharedClock() || !resultVideo || videoPending || resultVideo.paused || resultVideo.seeking || resultVideo.readyState < 2) return;
    const time = elapsed();
    if (lastVideoDriftCheck !== null && time - lastVideoDriftCheck < 1000) return;
    lastVideoDriftCheck = time;
    const targetTime = videoTimeForPhase();
    const duration = resultVideo.duration;
    let drift = Math.abs(resultVideo.currentTime - targetTime);
    if (Number.isFinite(duration) && duration > 0) drift = Math.min(drift, Math.abs(duration - drift));
    if (drift > .25) {
      try { resultVideo.currentTime = targetTime; } catch { /* Retry at the next bounded check. */ }
    }
  }
  function syncResultVideo(retry = false) {
    if (!resultVideo) return;
    if (!videoCanPlay()) { pauseResultVideo(); return; }
    if (videoWanted && (!retry || videoPending || !resultVideo.paused)) { correctSharedVideoDrift(); return; }
    applyVideoReset();
    if (usesSharedClock()) {
      // A visible clone may have joined an already running result segment.
      // Seek on playback entry, rather than restarting its video at frame zero.
      try {
        const targetTime = videoTimeForPhase();
        if (Math.abs(resultVideo.currentTime - targetTime) > .1) resultVideo.currentTime = targetTime;
        lastVideoDriftCheck = elapsed();
      } catch { /* Metadata/canplay will retry a seek that is not available yet. */ }
    }
    videoWanted = videoPending = true;
    const attempt = ++videoAttempt;
    try {
      Promise.resolve(resultVideo.play()).then(() => {
        if (attempt === videoAttempt) videoPending = false;
        // A play promise may settle after stop, navigation or a visibility change.
        if (!videoCanPlay()) resultVideo.pause();
      }, () => {
        if (attempt === videoAttempt) videoPending = false;
        // Keep the poster; retry on canplay or the next explicit playback entry.
      });
    } catch {
      if (attempt === videoAttempt) videoPending = false;
    }
  }
  function desiredLoopDuration() {
    const duration = resultVideo?.duration;
    return Number.isFinite(duration) && duration > 0
      ? Math.max(BASE_LOOP_MS, RESULT_START + duration * 1000 + 500)
      : BASE_LOOP_MS;
  }
  function configureTimeline() {
    const extended = loopMs !== BASE_LOOP_MS;
    const customFrames = extended ? readCustomPropertyFrames(new Set(animations.map(animation => animation.animationName).filter(Boolean))) : null;
    animations.forEach(animation => {
      const frames = sourceFrames.get(animation);
      if (!frames?.length) return;
      if (extended) {
        // Preserve every original millisecond; extend only the constant result hold.
        // Keeping the original CSS effect for the usual 41s loop also preserves
        // custom-property animations that browsers omit from getKeyframes().
        animation.effect.setKeyframes(frames.map(frame => {
          const offset = frame.offset ?? frame.computedOffset;
          const custom = customFrames.get(animation.animationName)?.filter(source => Math.abs(source.offset - offset) < .000001);
          const mapped = { ...frame, ...Object.assign({}, ...(custom || []).map(source => source.values)), offset:offset === 1 ? 1 : offset * BASE_LOOP_MS / loopMs };
          delete mapped.computedOffset;
          return mapped;
        }));
      }
      animation.effect.updateTiming({ duration:loopMs });
    });
  }
  function metadataChanged() {
    applyVideoReset();
    const duration = desiredLoopDuration();
    if (duration !== loopMs) {
      const phase = clock();
      const cycle = Math.floor(elapsed() / loopMs);
      const wasPlaying = playing;
      pause();
      loopMs = duration;
      configureTimeline();
      const time = usesSharedClock() ? sharedClock.read() : cycle * loopMs + Math.min(phase, loopMs - .001);
      seek(time);
      videoCycle = Math.floor(time / loopMs);
      if (wasPlaying) sync();
    }
    syncResultVideo();
  }

  function updateBusy(value) {
    if (value === busy) return;
    busy = value;
    submit?.setAttribute('aria-label', value ? '停止示例预览' : '预览创作过程');
    form?.setAttribute('aria-busy', String(value));
    if (tools) tools.inert = value;
  }
  function pause() {
    const time = elapsed();
    animations.forEach(animation => { animation.pause(); animation.currentTime = time; });
    cancelAnimationFrame(frame);
    frame = 0;
    playing = false;
    section.classList.remove('is-ai-playing');
  }
  function seek(time) {
    animations.forEach(animation => { animation.pause(); animation.currentTime = time; });
  }
  function initialize() {
    section.classList.add('ai-timeline');
    animations = [...stage.querySelectorAll('[data-ai-motion]')].flatMap(node => node.getAnimations());
    sourceFrames = new Map(animations.map(animation => [animation, animation.effect.getKeyframes()]));
    loopMs = desiredLoopDuration();
    configureTimeline();
    const time = sharedClock ? sharedClock.read() : 0;
    seek(time);
    videoCycle = Math.floor(time / loopMs);
    resetResultVideo();
  }
  function sync() {
    if (disposed) return;
    const run = ready && inView && !document.hidden && !reduced.matches && (mode === 'demo' || mode === 'preview');
    setClockMember(sharedClock, clockMember, run && mode === 'demo');
    if (!run) { pause(); syncResultVideo(); return; }
    if (playing || !animations.length) { syncResultVideo(); return; }
    playing = true;
    const time = elapsed();
    const now = document.timeline.currentTime;
    animations.forEach(animation => {
      animation.play();
      if (typeof now === 'number') animation.startTime = now - Number(time);
    });
    section.classList.add('is-ai-playing');
    syncResultVideo();
    frame = requestAnimationFrame(tick);
  }
  function tick() {
    frame = 0;
    if (!playing || disposed) return;
    if (usesSharedClock()) {
      const time = sharedClock.read();
      // Keep all replicas on the common clock if a native timeline is delayed.
      animations.forEach(animation => { if (Math.abs(Number(animation.currentTime || 0) - time) > 32) animation.currentTime = time; });
    }
    const time = clock();
    const cycle = Math.floor(elapsed() / loopMs);
    if (mode === 'demo' && cycle !== videoCycle) {
      videoCycle = cycle;
      resetResultVideo();
    }
    updateBusy(mode === 'preview' || (mode === 'demo' && time >= GENERATION_START && time < RESULT_END));
    if (mode === 'preview' && elapsed() >= RESULT_END) {
      pause(); seek(RESULT_END); mode = 'result'; updateBusy(false);
      section.classList.remove('is-ai-generating');
      feedback('创作示例已展示，可修改描述再次预览。');
      syncResultVideo();
      return;
    }
    syncResultVideo();
    frame = requestAnimationFrame(tick);
  }
  function takeover() {
    if (disposed || passive) return;
    touched = true;
    const time = clock();
    pause();
    seek(time >= RESULT_END || mode === 'result' ? RESULT_END : 0);
    mode = 'editing'; updateBusy(false);
    setClockMember(sharedClock, clockMember, false);
    section.classList.remove('is-ai-demo', 'is-ai-generating');
    section.classList.add('is-ai-user');
    syncResultVideo();
  }
  function stop() {
    if (passive) return;
    takeover(); seek(0);
    resetResultVideo();
    feedback('已停止示例预览，输入内容已保留。');
  }
  function preview() {
    if (passive) return;
    takeover();
    resetResultVideo();
    if (reduced.matches) {
      mode = 'result';
      feedback('创作示例已展示，可修改描述再次预览。');
      return;
    }
    if (!animations.length) initialize();
    mode = 'preview';
    seek(GENERATION_START); updateBusy(true);
    section.classList.add('is-ai-generating');
    feedback('正在播放创作示例…');
    sync();
  }
  function preferenceChanged() {
    pause();
    if (reduced.matches) {
      section.classList.remove('ai-timeline', 'is-ai-demo', 'is-ai-generating');
      section.classList.add('is-ai-user');
      animations = []; sourceFrames.clear(); mode = 'result'; updateBusy(false);
      setClockMember(sharedClock, clockMember, false);
    } else if (!touched) {
      initialize(); mode = 'demo';
      section.classList.remove('is-ai-user'); section.classList.add('is-ai-demo');
      sync();
    }
    syncResultVideo();
  }
  const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold:.1 });
  observer.observe(visibilityTarget || stage);
  on(document, 'visibilitychange', sync);
  on(reduced, 'change', preferenceChanged);
  on(resultVideo, 'loadedmetadata', metadataChanged);
  on(resultVideo, 'durationchange', metadataChanged);
  on(resultVideo, 'canplay', () => syncResultVideo(true));
  if (!passive) {
    on(input, 'focus', takeover);
    on(input, 'beforeinput', takeover);
    on(input, 'compositionstart', takeover);
    on(section, 'focusin', event => {
      if (event.target.closest('.c-ai-submit')) return;
      if (event.target.closest('input,textarea,button')) takeover();
    });
    on(section, 'pointerdown', event => {
      if (event.target.closest('.c-ai-submit')) return;
      if (event.target.closest('input,textarea,button')) takeover();
    }, { capture:true });
  }
  if (reduced.matches) preferenceChanged();
  else { initialize(); section.classList.add('is-ai-demo'); }
  waitForMotionReady({ signal:localSignal }).then(value => { if (value && !disposed) { ready = true; sync(); } });
  function cleanup() {
    if (disposed) return;
    disposed = true;
    pauseResultVideo();
    pause(); animations.forEach(animation => animation.cancel()); animations = [];
    sourceFrames.clear();
    setClockMember(sharedClock, clockMember, false, true);
    observer.disconnect(); controller.abort(); updateBusy(false);
    section.classList.remove('ai-timeline','is-ai-demo','is-ai-user','is-ai-generating','is-ai-playing');
  }
  on(signal, 'abort', cleanup, { once:true });
  return { generating:()=>busy, preview, stop, takeover, cleanup };
}
