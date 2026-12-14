import { waitForMotionReady } from './motion-ready.js';

// Source colors/geometry stay intact. Each light fans out from a fixed source;
// its soft interior flows independently while the base wash and dots stay still.
const beams = [
  { id:'a', matrix:[12.16,1.0966,-30.233,51.154,441.6,-75], color:'#ff7140', alpha:[.28,.182,.0448], period:19, flow:11, angle:13, phase:0 },
  { id:'b', matrix:[12.16,-1.0966,30.233,51.154,1478.4,-75], color:'#ff7140', alpha:[.28,.182,.0448], period:23, flow:13, angle:13, phase:2.8 },
  { id:'c', matrix:[9.1263,-.50102,15.498,43.077,844.8,-90], color:'#ff9045', alpha:[.15,.0975,.024], period:21, flow:12, angle:10, phase:1.3 },
  { id:'d', matrix:[9.1263,.50102,-15.498,43.077,1152,-112.5], color:'#ff9045', alpha:[.15,.0975,.024], period:27, flow:15, angle:11, phase:4.5 }
];
const stops = [0,.18,.36,.54,.72,.86,1];
const TAU = Math.PI * 2;
const smooth = value => value * value * (3 - 2 * value);
const rounded = value => Number(value.toFixed(7));

function sourceOpacity(beam, radius) {
  const offsets = [0,.36,.72,1], alphas = [...beam.alpha,0];
  const index = radius < .36 ? 0 : radius < .72 ? 1 : 2;
  const progress = (radius - offsets[index]) / (offsets[index + 1] - offsets[index]);
  return alphas[index] + (alphas[index + 1] - alphas[index]) * progress;
}

function lightFrame(beam, seconds) {
  const strength = smooth(Math.min(1, Math.max(0, seconds) / 1.2));
  const phase = Math.max(0, seconds) * TAU / beam.period;
  // Two gentle frequencies avoid an obvious synchronized left/right pendulum.
  const turn = (.78 * Math.sin(phase + beam.phase) + .22 * Math.sin(phase * .43 + beam.phase * 1.7)) * beam.angle * strength;
  const width = 1 + strength * (.16 * Math.sin(phase * .83 + beam.phase + 1.1) + .04 * Math.sin(phase * 1.31 + beam.phase * .5));
  const length = 1 + strength * .035 * Math.sin(phase * .67 + beam.phase);
  const theta = turn * Math.PI / 180, cosine = Math.cos(theta), sine = Math.sin(theta);
  const [a,b,c,d,e,f] = beam.matrix;
  const matrix = [(a*cosine-b*sine)*width,(a*sine+b*cosine)*width,(c*cosine-d*sine)*length,(c*sine+d*cosine)*length,e,f];
  const opacity = stops.map(radius => {
    // A broad, low-contrast wave travels down the light, never across the dots.
    // Interpolated extra stops are exactly the original gradient at t=0.
    const travel = TAU * (radius * 1.15 - seconds / beam.flow) + beam.phase;
    const variation = .055 * Math.sin(travel) + .02 * Math.sin(travel * .61 + beam.phase);
    return sourceOpacity(beam, radius) * (1 + strength * variation);
  });
  return { matrix, opacity, turn, width, length };
}

export function renderLandingLight() {
  const gradients = beams.map(beam => `<radialGradient id="landing-beam-${beam.id}" cx="0" cy="0" r="10" gradientUnits="userSpaceOnUse" gradientTransform="matrix(${beam.matrix.join(' ')})">${stops.map(offset => `<stop offset="${offset}" stop-color="${beam.color}" stop-opacity="${rounded(sourceOpacity(beam, offset))}"/>`).join('')}</radialGradient>`).join('');
  const fills = [...beams].reverse().map(beam => `<rect data-light-beam="${beam.id}" x="0" y="0" width="1920" height="750" fill="url(#landing-beam-${beam.id})"/>`).join('');
  return `<svg class="landing-light-svg" xmlns="http://www.w3.org/2000/svg" width="1920" height="750" viewBox="0 0 1920 750" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>${gradients}</defs>${fills}</svg>`;
}

// Reveal alongside the title's first entrance, then flow light inside the SVG.
export function setupLandingLight(landing) {
  if (!landing) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let onScreen = false;
  let primed = false;
  let revealed = false;
  let revealTimer = 0;
  let frame = 0;
  let lastTick = 0;
  let lastPaint = 0;
  let elapsed = 0;
  const layers = beams.map(beam => ({
    ...beam,
    gradient:landing.querySelector(`#landing-beam-${beam.id}`),
    stops:[...landing.querySelectorAll(`#landing-beam-${beam.id} stop`)]
  })).filter(beam => beam.gradient && beam.stops.length === stops.length);

  const active = () => !signal.aborted && revealed && onScreen && !document.hidden && !reduced.matches;
  function stop() {
    cancelAnimationFrame(frame);
    frame = lastTick = lastPaint = 0;
  }
  function restore() {
    paint(0);
  }
  function paint(seconds) {
    layers.forEach(beam => {
      const state = lightFrame(beam, seconds);
      beam.gradient.setAttribute('gradientTransform', `matrix(${state.matrix.map(rounded).join(' ')})`);
      beam.stops.forEach((stop, index) => stop.setAttribute('stop-opacity', String(rounded(state.opacity[index]))));
    });
  }
  function tick(now) {
    frame = 0;
    if (!active()) { stop(); return; }
    elapsed += lastTick ? Math.min(64, now-lastTick)/1000 : 0;
    lastTick = now;
    // Limit gradient repaints to approximately 30 fps, independently of the gallery.
    if (!lastPaint || now-lastPaint >= 32) { paint(elapsed); lastPaint = now; }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (signal.aborted) return;
    const running = active();
    landing.classList.toggle('is-light-active', running);
    if (running && layers.length) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      stop();
      if (reduced.matches) { elapsed = 0; restore(); }
    }
  }
  function revealWhenReady() {
    if (revealed || signal.aborted || !primed || !onScreen || document.hidden) return;
    revealed = true;
    landing.classList.add('is-light-ready');
    sync();
  }
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    revealWhenReady();
    sync();
  });
  visibilityObserver.observe(landing);
  document.addEventListener('visibilitychange', () => { revealWhenReady(); sync(); }, { signal });
  reduced.addEventListener('change', sync, { signal });

  waitForMotionReady({ signal, fontTimeoutMs:700 }).then(ready => {
    if (!ready) return;
    // Start during the title/UI entrance instead of waiting for every image
    // decode and every entrance to finish, which left the first screen blank.
    revealTimer = setTimeout(() => { primed = true; revealWhenReady(); }, 250);
  });
  return () => {
    controller.abort();
    clearTimeout(revealTimer);
    stop();
    restore();
    visibilityObserver.disconnect();
    landing.classList.remove('is-light-ready', 'is-light-active');
  };
}
