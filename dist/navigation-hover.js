// Source: Figma 41503:9788 (home) and 41552:9714 (recommend), read 2026-12-01.
// Geometry is [x, y, width, height, Figma rotation, opacity, optional cubic path].
// These are finite Smart Animate hover sequences, not repeating ambient motion.
const motions = [{"source":"41503:9788","leave":120,"states":[{"name":"Default","duration":0,"wait":0,"ease":"EASE_OUT","parts":[[2.4234,6.58,1.47,1.47,0,0],[24.0336,7.5098,1.05,1.05,0,0],[18.6103,22.8306,1.19,1.19,0,0],[-0.03,16.2017,0.98,0.98,0,0],[0,0,28,28,0,1]]},{"name":"Press","duration":80,"wait":0,"ease":"EASE_OUT","parts":[[2.4234,7,1.47,1.47,0,0],[24.0336,7.9298,1.05,1.05,0,0],[18.6103,23.2506,1.19,1.19,0,0],[-0.03,16.6217,0.98,0.98,0,0],[0.84,2.04,26.32,26.32,0,1]]},{"name":"Lift","duration":160,"wait":10,"ease":"EASE_OUT","parts":[[5.7374,1.4091,4.2,4.2,0,1],[25.303,9.6798,3,3,0,1],[11.7529,21.6499,3.4,3.4,0,1],[-1.1866,9.7083,2.8,2.8,0,1],[-4.2653,-0.8616,30.8,30.8,12,1]]},{"name":"Swing","duration":150,"wait":10,"ease":"EASE_OUT","parts":[[18.1091,2.1752,4.2,4.2,0,1],[21.5792,19.1282,3,3,0,1],[0.7685,17.5949,3.4,3.4,0,1],[6.352,2.4898,2.8,2.8,0,1],[1.7353,-5.5159,30.24,30.24,-10,1]]},{"name":"Return","duration":150,"wait":10,"ease":"EASE_OUT","parts":[[24.808,9.7098,3.99,3.99,0,1],[10.8515,22.4072,2.85,2.85,0,1],[-1.1427,9.1332,3.23,3.23,0,1],[17.918,2.7348,2.66,2.66,0,1],[-2.156,-0.5829,29.4,29.4,6,1]]},{"name":"Settle","duration":150,"wait":10,"ease":"EASE_OUT","parts":[[22.6861,18.3166,3.36,3.36,0,0.75],[1.7495,19.1133,2.4,2.4,0,0.75],[5.6777,3.334,2.72,2.72,0,0.75],[25.1749,9.3878,2.24,2.24,0,0.75],[0.4869,-1.5078,28.56,28.56,-3,1]]},{"name":"Land","duration":130,"wait":10,"ease":"EASE_OUT","parts":[[17.4873,23.3528,1.26,1.26,0,0],[-0.3986,14.6664,0.9,0.9,0,0],[14.1666,3.3396,1.02,1.02,0,0],[26.12,16.4817,0.84,0.84,0,0],[0.0426,1.1215,27.44,27.44,1,1]]},{"name":"Hover","duration":120,"wait":10,"ease":"EASE_OUT","parts":[[17.4873,23.1428,1.26,1.26,0,0],[-0.3986,14.4564,0.9,0.9,0,0],[14.1666,3.1296,1.02,1.02,0,0],[26.12,16.2717,0.84,0.84,0,0],[0,0,28,28,0,1]]}]},{"source":"41552:9714","leave":100,"states":[{"name":"Idle","duration":0,"wait":0,"ease":"EASE_OUT","parts":[[1.5486000000000002,21.497799999999998,3.5,17,0,0,[0.0014,0.0022,0.0009,0.0014,0.0005,0.0007,0,0]],[26.45,6.5,3.5,17,0,0,[0,0,0.0005,0.0007,0.0009,0.0014,0.0014,0.0022]],[-0.7016,23.097299999999997,3.8,20.2,0,0,[0.0016,0.0027,0.001,0.0018,0.0005,0.0009,0,0]],[28.7,4.9,3.8,20.2,0,0,[0,0,0.0005,0.0009,0.001,0.0018,0.0016,0.0027]],[-0.9195,7.8065,2.4,2.4,0,0],[26.5195,7.8065,2.4,2.4,0,0],[12.035,-9.265,0.93,0.93,0,0],[10.85,-10.45,3.3,3.3,0,0],[0,0,28,28,0,1]]},{"name":"Charge","duration":120,"wait":0,"ease":"EASE_IN","parts":[[3.8137,21.0783,3.5,13.94,0,0.3636,[0.7163,1.1717,0.4457,0.8254,0.2069,0.431,0,0]],[25.47,9.950000000000001,3.5,13.94,0,0,[0,0,0.0005,0.0007,0.0009,0.0014,0.0014,0.0022]],[2.2784,23.5598,3.8,16.564,0,0,[0.0016,0.0027,0.001,0.0018,0.0005,0.0009,0,0]],[27.72,8.638,3.8,16.564,0,0,[0,0,0.0005,0.0009,0.001,0.0018,0.0016,0.0027]],[1.9411,10.5837,2.4,2.4,0,0],[25.6589,10.5837,2.4,2.4,0,0],[12.035,-9.265,0.93,0.93,0,0],[10.85,-10.45,3.3,3.3,0,0],[5.2294,3.134,22.96,22.96,-8,1]]},{"name":"Rising","duration":80,"wait":1,"ease":"EASE_IN","parts":[[2.3941,14.3642,3.5,14.3579,0,1,[1.725,7.6049,0.3721,5.8213,-0.185,2.8016,0.0537,0]],[25.5999,9.3004,3.5,14.3579,0,0.6,[0,0,0.4465,0.5886,0.8063,1.3118,1.0794,2.1173]],[1.8675000000000002,23.3181,3.8,17.0605,0,0,[0.0016,0.0027,0.001,0.0018,0.0005,0.0009,0,0]],[27.8499,7.949,3.8,17.0605,0,0,[0,0,0.0005,0.0009,0.001,0.0018,0.0016,0.0027]],[1.5465,10.0259,2.4,2.4,0,0],[25.7725,10.0259,2.4,2.4,0,0],[12.035,-9.265,0.93,0.93,0,0],[10.85,-10.45,3.3,3.3,0,0],[4.3517,2.6268,23.6483,23.6483,-6.0686,1]]},{"name":"Rise","duration":100,"wait":1,"ease":"EASE_IN","parts":[[-1.875,2.5501,3.5,18.7,0,1,[1.725,16.4999,-0.575,12.5509,-0.575,3.9491,1.7249,0]],[26.95,2.55,3.5,18.7,0,1,[0,0,1.7994,3.0895,2.191,9.027,1.1749,13.3562]],[-4.3500000000000005,8.806099999999999,3.8,22.22,0,0.62,[1.95,12.0039,0.4206,9.1219,-0.2092,4.3985,0.0607,0]],[29.2,0.79,3.8,22.22,0,0.5636,[0,0,0.7647,1.441,1.3045,3.3424,1.6194,5.4333]],[1.553,-1.047,2.4,2.4,0,1],[22.847,-1.047,2.4,2.4,0,1],[12.035,-9.265,0.93,0.93,0,0],[10.85,-10.45,3.3,3.3,0,0],[-5.2681,-0.417,30.8,30.8,14,1]]},{"name":"Gather","duration":100,"wait":1,"ease":"EASE_OUT","parts":[[-3.6994000000000002,-2.3302,3.5,20.2508,0,1,[1.725,17.8682,-0.575,13.5917,-0.575,4.2765,1.7249,0]],[27.1324,-2.3303000000000003,3.5,20.2508,0,1,[0,0,2.3,4.2764,2.3,13.5916,0.0001,17.8682]],[-6.1744,-4.2361,3.8,24.0627,0,0.62,[1.95,21.6801,-0.65,16.3744,-0.65,5.3058,1.9499,0]],[29.3824,-4.2363,3.8,24.0627,0,0.62,[0,0,2.2941,4.6815,2.564,13.8499,0.8097,19.5871]],[6.1058,-9.0841,2.4,2.4,0,1],[16.6522,-9.0841,2.4,2.4,0,1],[12.035,-9.265,0.93,0.93,0,0],[10.85,-10.45,3.3,3.3,0,0],[-9.1647,-2.532,33.3542,33.3542,22.2099,1]]},{"name":"StarPop","duration":80,"wait":1,"ease":"EASE_OUT","parts":[[-3.8750000000000004,-2.7999,3.5,20.4,0,1,[1.725,17.9999,-0.575,13.6919,-0.575,4.3081,1.7249,0]],[27.15,-2.8,3.5,20.4,0,1,[0,0,2.3,4.308,2.3,13.6918,0.0001,17.9999]],[-6.3500000000000005,-4.7198,3.8,24.24,0,0.62,[1.95,21.8398,-0.65,16.4951,-0.65,5.3449,1.9499,0]],[29.4,-4.72,3.8,24.24,0,0.62,[0,0,2.6,5.3447,2.6,16.495,0.0001,21.8398]],[11.3,-10,2.4,2.4,0,0.3333],[11.3,-10,2.4,2.4,0,0.3333],[11.3567,-9.9433,2.2867,2.2867,0,0.5652],[10.85,-10.45,3.3,3.3,0,0],[-9.5288,-2.7002,33.6,33.6,23,1]]},{"name":"Release","duration":100,"wait":1,"ease":"EASE_IN","parts":[[-2.9944,-1.0138999999999998,3.5,19.5573,0,1,[0.2236,12.1155,-0.3395,7.867,0.161,2.8085,1.7249,0]],[26.9402,0.5950000000000002,3.5,19.5573,0,1,[0.7042,0,2.2693,4.5322,2.0346,11.9937,0,15.6473]],[-5.4694,-2.8545,3.8,23.2387,0,0.62,[1.95,20.9377,-0.65,15.8137,-0.65,5.1241,1.9499,0]],[29.1901,-2.8546999999999993,3.8,23.2387,0,0.62,[0,0,2.6,5.124,2.6,15.8136,0.0001,20.9377]],[11.6353,-8.0405,2.4,2.4,0,0],[11.6353,-8.0405,2.4,2.4,0,0],[8.8043,-13.3529,6.82,6.82,0,1],[10.0016,-12.1555,4.4254,4.4254,0,0.5647],[-7.4409,-2.7629,32.212,32.212,17.8972,1]]},{"name":"Land","duration":90,"wait":1,"ease":"EASE_IN","parts":[[2.3886,9.450099999999999,3.5,14.62,0,1,[0,3.8429,0.265,2.3484,0.7654,0.988,1.5014,0]],[25.7101,15.334299999999999,3.5,14.62,0,1,[1.7147,0,1.81,2.636,1.2384,5.3532,0,7.0156]],[-0.30999999999999994,8.0741,3.8,17.372,0,0.62,[0.6701,12.8138,-0.5387,8.6929,-0.1121,3.038,1.9499,0]],[27.9601,8.470600000000001,3.8,17.372,0,0.62,[0.2513,0,2.597,3.9619,2.5133,11.5525,0,15.2553]],[13.6,3.44,2.4,2.4,0,0],[13.6,3.44,2.4,2.4,0,0],[8.9406,-13.988,6.0331,6.0331,0,0.8846],[9.021,-13.9076,5.8723,5.8723,0,0.4059],[5.5264,1.6198,24.08,24.08,-12,1]]},{"name":"Afterglow","duration":130,"wait":1,"ease":"EASE_OUT","parts":[[0.14070000000000027,3.1628,3.5,18.4462,0,0,[0,0.002,0.0004,0.0014,0.0009,0.0007,0.0013,0]],[26.9137,18.9694,3.5,18.4462,0,1,[0.2551,0,0.1735,0.1628,0.0884,0.3194,0,0.4692]],[-3.8701,1.4266999999999999,3.8,21.9184,0,0.62,[0,6.4415,0.2782,3.9572,0.8656,1.6665,1.7621,0]],[29.1637,10.5553,3.8,21.9184,0,0.62,[1.9413,0,2.0337,3.9711,1.3866,8.0418,0,10.6194]],[12.3279,-3.635,2.4,2.4,0,0],[12.3279,-3.635,2.4,2.4,0,0],[10.2742,-13.7687,2.6231,2.6231,0,0.3846],[7.6046,-16.4383,7.9623,7.9623,0,0.1765],[-3.3068,-2.0457,30.382,30.382,6.5928,1]]},{"name":"Rebound","duration":50,"wait":1,"ease":"EASE_OUT","parts":[[0.05860000000000021,3.0251,3.5,18.53,0,0,[0,0.002,0.0004,0.0014,0.0009,0.0007,0.0013,0]],[26.9401,19.3727,3.5,18.53,0,0,[0.0013,0,0.0009,0.0007,0.0004,0.0014,0,0.002]],[-3.303,1.2811000000000001,3.8,22.018,0,0.62,[0,2.9272,0.2937,1.8308,0.6646,0.837,1.1129,0]],[29.1901,14.171600000000002,3.8,22.018,0,0.62,[1.8113,0,1.557,2.6781,0.9533,5.1671,0,6.9472]],[12.3,-3.79,2.4,2.4,0,0],[12.3,-3.79,2.4,2.4,0,0],[10.7871,-13.6843,1.3115,1.3115,0,0.1923],[7.0598,-17.4116,8.7662,8.7662,0,0.0882],[-3.506,-2.0865,30.52,30.52,7,1]]},{"name":"Settle","duration":190,"wait":1,"ease":"EASE_IN","parts":[[2.1886,7.4001,3.5,16.32,0,0,[0,0.002,0.0004,0.0014,0.0009,0.0007,0.0013,0]],[26.2101,21.797900000000002,3.5,16.32,0,0,[0.0013,0,0.0009,0.0007,0.0004,0.0014,0,0.002]],[-0.06159999999999988,5.8641,3.8,19.392,0,0,[0,0.0025,0.0005,0.0017,0.001,0.0008,0.0015,0]],[28.4601,23.3334,3.8,19.392,0,0,[0.0015,0,0.001,0.0008,0.0005,0.0017,0,0.0025]],[13,1.04,2.4,2.4,0,0],[13,1.04,2.4,2.4,0,0],[11.145,-13.755,0.31,0.31,0,0],[6.515,-18.385,9.57,9.57,0,0],[1.4818,0.475,26.88,26.88,-3,1]]},{"name":"Tail","duration":160,"wait":1,"ease":"EASE_OUT","parts":[[1.2286000000000001,5.9501,3.5,17.34,0,0,[0,0.002,0.0004,0.0014,0.0009,0.0007,0.0013,0]],[26.5701,21.247799999999998,3.5,17.34,0,0,[0.0013,0,0.0009,0.0007,0.0004,0.0014,0,0.002]],[-1.0215999999999998,4.3181,3.8,20.604,0,0,[0,0.0025,0.0005,0.0017,0.001,0.0008,0.0015,0]],[28.8201,22.8793,3.8,20.604,0,0,[0.0015,0,0.001,0.0008,0.0005,0.0017,0,0.0025]],[12.7,-0.62,2.4,2.4,0,0],[12.7,-0.62,2.4,2.4,0,0],[11.145,-13.755,0.31,0.31,0,0],[6.515,-18.385,9.57,9.57,0,0],[-0.627,-0.4286,28.56,28.56,1,1]]},{"name":"Hovered","duration":160,"wait":1,"ease":"EASE_IN_AND_OUT","parts":[[1.5486000000000002,6.5001,3.5,17,0,0,[0,0.002,0.0004,0.0014,0.0009,0.0007,0.0013,0]],[26.4501,21.497799999999998,3.5,17,0,0,[0.0013,0,0.0009,0.0007,0.0004,0.0014,0,0.002]],[-0.7016,4.9001,3.8,20.2,0,0,[0,0.0025,0.0005,0.0017,0.001,0.0008,0.0015,0]],[28.7001,23.097299999999997,3.8,20.2,0,0,[0.0015,0,0.001,0.0008,0.0005,0.0017,0,0.0025]],[12.8,0,2.4,2.4,0,0],[12.8,0,2.4,2.4,0,0],[11.145,-13.755,0.31,0.31,0,0],[6.515,-18.385,9.57,9.57,0,0],[0,0,28,28,0,1]]}]}];
const SVG_NS = 'http://www.w3.org/2000/svg';
const easeCurves = { EASE_IN: [.42, 0, 1, 1], EASE_OUT: [0, 0, .58, 1], EASE_IN_AND_OUT: [.42, 0, .58, 1] };
function ease(progress, type) {
  const [x1, y1, x2, y2] = easeCurves[type] || easeCurves.EASE_OUT;
  const curve = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  let lo = 0, hi = 1, t = progress;
  for (let i = 0; i < 12; i++) {
    const x = curve(t, x1, x2);
    if (Math.abs(x - progress) < .0001) break;
    if (x < progress) lo = t; else hi = t;
    t = (lo + hi) / 2;
  }
  return curve(t, y1, y2);
}
const interpolate = (from, to, t) => from.map((part, index) => part.map((value, key) =>
  Array.isArray(value) ? value.map((v, j) => v + (to[index][key][j] - v) * t) : value + (to[index][key] - value) * t
));
function element(name, attributes = {}) {
  const node = document.createElementNS(SVG_NS, name);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}
function makeScene(kind) {
  const scene = element('svg', { class: 'nav-hover-scene', viewBox: '0 0 28 28', 'aria-hidden': 'true', focusable: 'false' });
  const kinds = kind === 0 ? ['star', 'dot', 'square', 'small-star', 'body'] : ['arc', 'arc', 'arc', 'arc', 'dot', 'dot', 'star', 'ring', 'body'];
  const parts = kinds.map((type, index) => {
    const group = element('g');
    let shape;
    if (type === 'body') {
      shape = element('image', { href: new URL(`./assets/navigation/${kind === 0 ? 'home' : 'recommend'}-hover-body.svg`, import.meta.url).href, width: 28, height: 28 });
    } else if (type === 'star' || type === 'small-star') {
      // Original Figma star vectors; preserve their distinct inner-radius proportions.
      const path = kind === 1
        ? 'M3.41 0L4.27804 2.54196L6.82 3.41L4.27804 4.27804L3.41 6.82L2.54196 4.27804L0 3.41L2.54196 2.54196L3.41 0Z'
        : type === 'small-star'
          ? 'M1.4 0L1.73658 1.06342L2.8 1.4L1.73658 1.73658L1.4 2.8L1.06342 1.73658L0 1.4L1.06342 1.06342L1.4 0Z'
          : 'M2.1 0L2.60487 1.59513L4.2 2.1L2.60487 2.60487L2.1 4.2L1.59513 2.60487L0 2.1L1.59513 1.59513L2.1 0Z';
      shape = element('path', { d: path, fill: kind === 1 ? '#50c9ef' : type === 'small-star' ? '#ff4d00' : '#ffaa00' });
    } else if (type === 'dot') {
      shape = element('ellipse', { fill: kind === 0 ? '#ff4d00' : index === 4 ? '#50c9ef' : '#90aab5' });
    } else if (type === 'square') {
      shape = element('rect', { fill: '#ffaa00', rx: .8 });
    } else if (type === 'ring') {
      shape = element('circle', { fill: 'none', stroke: '#90aab5', 'stroke-width': .55 });
    } else {
      shape = element('path', { fill: 'none', stroke: index < 2 ? '#50c9ef' : '#90aab5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    }
    group.append(shape);
    scene.append(group);
    return { group, shape, type };
  });
  return { scene, parts, kind };
}
function paint(view, values) {
  view.parts.forEach(({ group, shape, type }, index) => {
    const [x, y, width, height, rotation, opacity, path] = values[index];
    let transform = `translate(${x} ${y}) rotate(${-rotation})`;
    if (type === 'body') transform += ` scale(${width / 28} ${height / 28})`;
    if (type === 'star' || type === 'small-star') {
      const size = view.kind === 1 ? 6.82 : type === 'small-star' ? 2.8 : 4.2;
      transform += ` scale(${width / size} ${height / size})`;
    }
    group.setAttribute('transform', transform);
    group.setAttribute('opacity', opacity);
    if (type === 'dot') {
      shape.setAttribute('cx', width / 2); shape.setAttribute('cy', height / 2);
      shape.setAttribute('rx', width / 2); shape.setAttribute('ry', height / 2);
    } else if (type === 'square') {
      shape.setAttribute('width', width); shape.setAttribute('height', height);
    } else if (type === 'ring') {
      shape.setAttribute('cx', width / 2); shape.setAttribute('cy', height / 2);
      shape.setAttribute('r', Math.max(0, (width - .55) / 2));
    } else if (type === 'arc') {
      shape.setAttribute('d', `M ${path[0]} ${path[1]} C ${path.slice(2).join(' ')}`);
      // Figma scales a stroke by the geometric mean of the frame axes.
      shape.setAttribute('stroke-width', (index < 2 ? 1.15 : .7) * Math.sqrt(height / (index < 2 ? 17 : 20.2)));
    }
  });
}
export function setupNavigationHover(menu) {
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const cleanups = [];
  ['首页', '为你推荐'].forEach((label, kind) => {
    const item = [...menu.querySelectorAll('.nav-item')].find(node => node.getAttribute('aria-label') === label);
    const slot = item?.querySelector('.icon-slot');
    if (!item || !slot) return;
    const motion = motions[kind], rest = motion.states[0].parts;
    const view = makeScene(kind);
    slot.append(view.scene); slot.classList.add('nav-hover-slot');
    let frame = 0, current = rest, hovering = false, focused = false;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const reset = () => {
      stop(); current = rest; paint(view, rest); slot.classList.remove('nav-hover-playing');
    };
    function run(states, onComplete) {
      stop();
      const start = performance.now();
      let previous = current, end = 0;
      const segments = [];
      states.forEach(state => {
        end += state.wait;
        segments.push({ begin: end, end: end + state.duration, from: previous, to: state.parts, ease: state.ease });
        end += state.duration; previous = state.parts;
      });
      function tick(now) {
        const elapsed = now - start;
        let result = current;
        for (const segment of segments) {
          if (elapsed < segment.begin) { result = segment.from; break; }
          if (elapsed >= segment.end) { result = segment.to; continue; }
          result = interpolate(segment.from, segment.to, ease((elapsed - segment.begin) / Math.max(1, segment.end - segment.begin), segment.ease));
          break;
        }
        current = result; paint(view, result);
        if (elapsed < end) frame = requestAnimationFrame(tick);
        else { frame = 0; onComplete?.(); }
      }
      frame = requestAnimationFrame(tick);
    }
    function enter() {
      if (reduced.matches || document.hidden) return;
      slot.classList.add('nav-hover-playing');
      paint(view, current);
      run(motion.states.slice(1));
    }
    function leave() {
      if (hovering || focused || !slot.classList.contains('nav-hover-playing')) return;
      if (reduced.matches) { reset(); return; }
      run([{ duration: motion.leave, wait: 0, ease: 'EASE_OUT', parts: rest }], reset);
    }
    item.addEventListener('pointerenter', event => {
      if (!fine.matches || event.pointerType === 'touch') return;
      hovering = true; if (!focused) enter();
    }, { signal });
    item.addEventListener('pointerleave', () => { hovering = false; leave(); }, { signal });
    item.addEventListener('focus', () => {
      focused = item.matches(':focus-visible');
      if (focused && !hovering) enter();
    }, { signal });
    item.addEventListener('blur', () => { focused = false; leave(); }, { signal });
    reduced.addEventListener('change', reset, { signal });
    document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); }, { signal });
    paint(view, rest);
    cleanups.push(() => { reset(); view.scene.remove(); slot.classList.remove('nav-hover-slot'); });
  });
  return () => { controller.abort(); cleanups.forEach(cleanup => cleanup()); };
}
