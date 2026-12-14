// The reference shader bends texture coordinates, not the DOM rectangle:
// uv.x -= (screenX - .5) * (1 - sin(screenY * PI)) * rippleStrength.
// A viewport-aligned displacement map applies the same field to live media.
let sequence = 0;
const NS = 'http://www.w3.org/2000/svg';

export function createGameGridCurve() {
  if (!CSS.supports('filter', 'url("#grid-curve")')) return null;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('gm-curve-definitions');
  const defs = document.createElementNS(NS, 'defs');
  svg.append(defs);
  document.body.append(svg);
  const entries = new Set();
  let viewportWidth = 0;
  let viewportHeight = 0;
  let map = '';

  function node(name, attributes) {
    const element = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
    return element;
  }

  function resize() {
    const width = document.documentElement.clientWidth;
    const height = innerHeight;
    if (width === viewportWidth && height === viewportHeight) return;
    viewportWidth = width;
    viewportHeight = height;
    const canvas = document.createElement('canvas');
    // A coarse map stretched across three screens quantizes the curved edge.
    // Keep sampling close to CSS-pixel resolution, with a bounded allocation.
    canvas.width = Math.min(1536, Math.max(512, Math.ceil(width)));
    canvas.height = Math.min(3072, Math.max(768, Math.ceil(height * 3)));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Displacement map unavailable');
    const image = context.createImageData(canvas.width, canvas.height);
    // Extend one viewport above/below, so a partially visible card has no map seam.
    for (let y = 0; y < canvas.height; y++) {
      const screenY = Math.max(0, Math.min(1, y / (canvas.height - 1) * 3 - 1));
      const curvature = 1 - Math.sin(screenY * Math.PI);
      for (let x = 0; x < canvas.width; x++) {
        const offset = (y * canvas.width + x) * 4;
        image.data[offset] = Math.round((.5 - (x / (canvas.width - 1) - .5) * curvature) * 255);
        image.data[offset + 1] = image.data[offset + 2] = 128;
        image.data[offset + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    map = canvas.toDataURL();
    for (const entry of entries) entry.image.setAttribute('href', map);
  }

  function add(card, pictures) {
    const id = `gm-curve-${++sequence}`;
    const filter = node('filter', { id, filterUnits:'userSpaceOnUse', primitiveUnits:'userSpaceOnUse', 'color-interpolation-filters':'sRGB' });
    const image = node('feImage', { href:map, preserveAspectRatio:'none', result:'viewport-field' });
    // Set the unused vertical channel to exactly .5 (not 128/255).
    const channels = node('feColorMatrix', { in:'viewport-field', type:'matrix', values:'1 0 0 0 0  0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 1', result:'bend-field' });
    const displacement = node('feDisplacementMap', { in:'SourceGraphic', in2:'bend-field', scale:0, xChannelSelector:'R', yChannelSelector:'G', result:'curved-media' });
    // SVG displacement resamples the already-rasterized rounded silhouette.
    // Antialias only its one-pixel perimeter; keep the interior texture sharp.
    const edgeSmooth = node('feGaussianBlur', { in:'curved-media', stdDeviation:.45, result:'smooth-edge' });
    const interior = node('feMorphology', { in:'curved-media', operator:'erode', radius:1, result:'interior-mask' });
    const edge = node('feComposite', { in:'smooth-edge', in2:'interior-mask', operator:'out', result:'antialiased-edge' });
    const core = node('feComposite', { in:'curved-media', in2:'interior-mask', operator:'in', result:'sharp-interior' });
    const merge = node('feMerge', {});
    merge.append(node('feMergeNode', { in:'antialiased-edge' }), node('feMergeNode', { in:'sharp-interior' }));
    filter.append(image, channels, displacement, edgeSmooth, interior, edge, core, merge);
    defs.append(filter);
    const entry = { card, pictures, filter, image, displacement, id, width:0, active:false, attributes:{}, scale:'0' };
    entries.add(entry);
    return entry;
  }

  function read(entry) {
    const rect = entry.pictures[0].getBoundingClientRect();
    const width = entry.pictures[0].offsetWidth || rect.width;
    const height = entry.pictures[0].offsetHeight || rect.height;
    return { left:rect.left, top:rect.top, width, height };
  }

  function measure(entry, geometry) {
    const { left, top, width, height } = geometry;
    if (!width || !height) return;
    entry.width = width;
    // The field is shared by the full row. Its maximum displacement is half
    // the viewport-scaled strength, including the rounded silhouette.
    const padding = Math.ceil(viewportWidth * .065 / 2) + 3;
    const write = (element, prefix, values) => {
      for (const [key, value] of Object.entries(values)) {
        const cacheKey = `${prefix}-${key}`;
        if (entry.attributes[cacheKey] === value) continue;
        entry.attributes[cacheKey] = value;
        element.setAttribute(key, value);
      }
    };
    write(entry.filter, 'filter', { x:-padding, y:-padding, width:width + padding * 2, height:height + padding * 2 });
    write(entry.image, 'image', { x:-left, y:-top - viewportHeight, width:viewportWidth, height:viewportHeight * 3 });
  }

  function update(entry, strength) {
    strength = Math.max(0, Math.min(.065, strength));
    const active = strength > .00015 && entry.width > 0;
    // Using the card width made five-column layouts almost imperceptible.
    // A common screen-space scale keeps both sides on one continuous curve.
    const scale = active ? (viewportWidth * strength).toFixed(3) : '0';
    if (scale !== entry.scale) {
      entry.scale = scale;
      entry.displacement.setAttribute('scale', scale);
    }
    if (active !== entry.active) {
      entry.active = active;
      entry.card.classList.toggle('gm-curving', active);
      if (active) entry.card.style.setProperty('--gm-curve-filter', `url("#${entry.id}")`);
      else entry.card.style.removeProperty('--gm-curve-filter');
    }
  }

  function remove(entry) {
    entry.card.classList.remove('gm-curving');
    entry.card.style.removeProperty('--gm-curve-filter');
    entry.filter.remove();
    entries.delete(entry);
  }

  try { resize(); } catch { svg.remove(); return null; }
  return { add, read, measure, update, resize, remove, cleanup() { [...entries].forEach(remove); svg.remove(); } };
}
