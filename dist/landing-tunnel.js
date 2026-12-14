import { landingGames, landingGalleryGeometry } from './landing-gallery.js';
import { galleryEntrance, GALLERY_ENTRANCE_DURATION } from './landing-gallery-entrance.js';

// A continuous curved ribbon, rendered independently of the rest of the page.
// The seven original game covers remain in their Figma order.
const CARD_WIDTH = landingGalleryGeometry.width / 100;
const CARD_HEIGHT = landingGalleryGeometry.height / 100;
const CARD_RADIUS = landingGalleryGeometry.radius / 100;
const PITCH = landingGalleryGeometry.pitch / 100;
const SPEED = .42 * 3.4 / 1.8;
const SEGMENTS = 72;
const mod = (n, d) => ((n % d) + d) % d;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

// Sample an ellipse by distance, so images travel at a constant surface speed.
const arc = [{ s: 0, x: 0, z: -15.4, angle: 0 }];
for (let i = 1; i <= 4096; i++) {
  const angle = i / 4096 * 2.25;
  const x = 5.25 * Math.sin(angle), z = -7.4 - 8 * Math.cos(angle);
  const previous = arc[i - 1];
  arc.push({ s: previous.s + Math.hypot(x - previous.x, z - previous.z), x, z, angle });
}
function surface(distance) {
  const direction = Math.sign(distance) || 1;
  let s = Math.abs(distance);
  // The source ellipse supplies the curvature, including at both exits.
  s = Math.min(arc.at(-1).s, s);
  let low = 0, high = arc.length - 1;
  while (high - low > 1) { const mid = (low + high) >> 1; if (arc[mid].s < s) low = mid; else high = mid; }
  const a = arc[low], b = arc[high], mix = (s - a.s) / (b.s - a.s);
  return { x: direction * (a.x + (b.x - a.x) * mix), z: a.z + (b.z - a.z) * mix };
}

const vertexShader = `
attribute vec3 aPosition;
attribute vec2 aUV;
uniform vec2 uView;
uniform float uFocal;
varying vec2 vUV;
void main() {
  float depth = max(.1, -aPosition.z);
  // Perspective w also gives perspective-correct texture interpolation.
  gl_Position = vec4(aPosition.x * uFocal * 2. / uView.x,
    aPosition.y * uFocal * 2. / uView.y, depth * .99 - .1, depth);
  vUV = aUV;
}`;
const imageShader = derivatives => `
${derivatives ? '#extension GL_OES_standard_derivatives : enable' : ''}
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uImage;
uniform vec2 uCrop;
uniform vec2 uCardSize;
uniform float uRadius;
uniform float uEdgeAA;
uniform float uPresence;
uniform float uReveal;
uniform vec2 uIntroView;
uniform vec2 uRenderSize;
uniform float uIntroTime;
varying vec2 vUV;
vec3 introCardColor() {
  // Keep the placeholder light and neutral, with only a soft screen-space tint.
  // The tint fades with the whole cover and never changes its final colours.
  vec2 pixel = (gl_FragCoord.xy/uRenderSize-.5)*uIntroView;
  float radius = min(220.,min(uIntroView.x,uIntroView.y)*.5);
  vec2 q = abs(pixel)-uIntroView*.5+radius;
  float distance = max(-(length(max(q,0.))+min(max(q.x,q.y),0.)-radius),0.);
  float spread = uIntroView.x <= 1024. ? 31. : 62.;
  float near = distance/spread, far = distance/(spread*1.9);
  float profile = .72*exp(-.5*near*near)+.28*exp(-.5*far*far);
  float phase = fract(atan(pixel.y,pixel.x)/6.2831853+.5+uIntroTime*.09)*4.;
  float blend = smoothstep(0.,1.,fract(phase));
  // Covers and this understated pastel are both sampled in sRGB space.
  vec3 a=vec3(.882,.267,.333), b=vec3(0.,.878,.565);
  vec3 c=vec3(0.,.349,.878), d=vec3(.271,.149,1.);
  vec3 tint = phase<1. ? mix(a,b,blend) : phase<2. ? mix(b,c,blend)
    : phase<3. ? mix(c,d,blend) : mix(d,a,blend);
  vec3 pastel = mix(vec3(.96),tint,.16);
  return mix(vec3(.91,.92,.93),pastel,profile*.18);
}
void main() {
  // Measure in the card's surface units, so a circular corner follows the curved mesh and perspective.
  vec2 p = abs((vUV-.5)*uCardSize) - (uCardSize*.5-vec2(uRadius));
  float edge = length(max(p,0.)) + min(max(p.x,p.y),0.) - uRadius;
  float aa = max(${derivatives ? 'fwidth(edge)' : 'uEdgeAA'}, .00001);
  float coverage = 1.-smoothstep(-aa*.5,aa*.5,edge);
  if (coverage <= 0.) discard;
  // Textures, scene framebuffer and final canvas all use premultiplied alpha.
  vec4 cover = texture2D(uImage,(vUV-.5)*uCrop+.5);
  // Reveal the complete cover continuously, without blocks or glitch steps.
  // The fully revealed branch keeps the original cover colours untouched.
  if (uReveal < 1.) {
    float reveal = smoothstep(0.,1.,clamp(uReveal,0.,1.));
    cover = mix(vec4(introCardColor(),1.),cover,reveal);
  }
  gl_FragColor = cover*coverage*uPresence;
}`;
const screenVertex = `
attribute vec2 aPosition;
varying vec2 vUV;
void main(){vUV=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}`;
const compositeShader = `
precision mediump float;
uniform sampler2D uScene;
varying vec2 vUV;
void main(){
  // Match the source alpha fade without adding edge blur, chromatic fringes or mirrored sampling.
  gl_FragColor=texture2D(uScene,vUV);
}`;

function program(gl, vertex, fragment) {
  const result = gl.createProgram();
  const shaders = [];
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(result, shader); shaders.push(shader);
  }
  gl.linkProgram(result);
  shaders.forEach(shader => gl.deleteShader(shader));
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(result));
  return result;
}

function createRenderer(canvas, images) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const derivatives = !!gl.getExtension('OES_standard_derivatives');
  const cards = program(gl, vertexShader, imageShader(derivatives)), composite = program(gl, screenVertex, compositeShader);
  const mesh = gl.createBuffer(), screen = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, screen);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  const target = gl.createFramebuffer(), scene = gl.createTexture();
  function upload(texture, image) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  }
  const textures = images.map(image => {
    const texture = gl.createTexture();
    upload(texture, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  });
  const attrib = (p, name) => gl.getAttribLocation(p, name);
  const uniform = (p, name) => gl.getUniformLocation(p, name);
  const locations = { position: attrib(cards,'aPosition'), uv: attrib(cards,'aUV'), view: uniform(cards,'uView'), focal: uniform(cards,'uFocal'), image: uniform(cards,'uImage'), crop: uniform(cards,'uCrop'), cardSize: uniform(cards,'uCardSize'), radius: uniform(cards,'uRadius'), edgeAA: uniform(cards,'uEdgeAA'), presence: uniform(cards,'uPresence'), reveal: uniform(cards,'uReveal'), renderSize: uniform(cards,'uRenderSize'), introView: uniform(cards,'uIntroView'), introTime: uniform(cards,'uIntroTime'), screen: attrib(composite,'aPosition'), scene: uniform(composite,'uScene') };
  const vertices = new Float32Array(SEGMENTS * 6 * 5);
  let width = 0, height = 0, cardZoom = 1;
  function resize() {
    cardZoom = parseFloat(getComputedStyle(canvas).getPropertyValue('--landing-card-zoom')) || 1;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 1.75);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    gl.bindTexture(gl.TEXTURE_2D, scene);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Gallery framebuffer unavailable');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function draw(offset, fold, elapsed = GALLERY_ENTRANCE_DURATION, entranceTravel = true) {
    if (!width || !height || gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(cards); gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
    gl.enableVertexAttribArray(locations.position); gl.enableVertexAttribArray(locations.uv);
    gl.vertexAttribPointer(locations.position,3,gl.FLOAT,false,20,0);
    gl.vertexAttribPointer(locations.uv,2,gl.FLOAT,false,20,12);
    gl.uniform2f(locations.view,width,height);
    gl.uniform2f(locations.renderSize,canvas.width,canvas.height);
    gl.uniform2f(locations.introView,width,height);
    gl.uniform1f(locations.introTime,elapsed);
    const focal = Math.max(width / 1920, .43) * landingGalleryGeometry.perspective * cardZoom;
    gl.uniform1f(locations.focal,focal);
    gl.uniform2f(locations.cardSize,CARD_WIDTH,CARD_HEIGHT);
    gl.uniform1f(locations.radius,CARD_RADIUS);
    gl.uniform1i(locations.image,0); gl.activeTexture(gl.TEXTURE0);
    const entrance = galleryEntrance(elapsed);
    const position = offset + (entranceTravel ? entrance.travel * PITCH : 0);
    const base = Math.floor(position / PITCH), progress = position - base * PITCH;
    // Far cards draw first, keeping the near exits in front during a fast fold.
    const slots = Array.from({length:11},(_,j)=>j-5).sort((a,b)=>Math.abs(a*PITCH-progress)-Math.abs(b*PITCH-progress));
    for (const slot of slots) {
      const center = slot * PITCH - progress;
      if (Math.abs(center) > 16) continue;
      const game = mod(slot + base + 3, images.length);
      const appearance = galleryEntrance(elapsed, game);
      if (appearance.presence === 0) continue;
      gl.uniform1f(locations.presence,appearance.presence);
      gl.uniform1f(locations.reveal,appearance.reveal);
      const origin = surface(center);
      gl.uniform1f(locations.edgeAA,Math.max(.00001,-origin.z/(focal*canvas.height/height)));
      const angle = fold * (1 - clamp((Math.abs(center)-8)/5,0,1));
      const cosine = Math.cos(angle), sine = Math.sin(angle);
      let cursor = 0;
      function point(u, v) {
        const p = surface(center + (u-.5)*CARD_WIDTH*entrance.scale);
        const x = p.x-origin.x, z = p.z-origin.z;
        vertices[cursor++]=origin.x+x*cosine+z*sine;
        // Growth is anchored at the top edge, as in the reference. At scale 1
        // this is exactly the original centred card geometry.
        vertices[cursor++]=CARD_HEIGHT*.5+(v-1)*CARD_HEIGHT*entrance.scale;
        vertices[cursor++]=origin.z-x*sine+z*cosine;
        vertices[cursor++]=u; vertices[cursor++]=v;
      }
      for(let segment=0;segment<SEGMENTS;segment++){
        const a=segment/SEGMENTS,b=(segment+1)/SEGMENTS;
        point(a,0);point(b,0);point(a,1);point(a,1);point(b,0);point(b,1);
      }
      const imageAspect=images[game].naturalWidth/images[game].naturalHeight;
      const targetAspect=CARD_WIDTH/CARD_HEIGHT;
      gl.uniform2f(locations.crop,Math.min(1,targetAspect/imageAspect),Math.min(1,imageAspect/targetAspect));
      gl.bindTexture(gl.TEXTURE_2D,textures[game]);
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,SEGMENTS*6);
    }
    gl.disableVertexAttribArray(locations.position); gl.disableVertexAttribArray(locations.uv);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND);
    gl.useProgram(composite); gl.bindBuffer(gl.ARRAY_BUFFER,screen);
    gl.enableVertexAttribArray(locations.screen);gl.vertexAttribPointer(locations.screen,2,gl.FLOAT,false,8,0);
    gl.bindTexture(gl.TEXTURE_2D,scene);gl.uniform1i(locations.scene,0);
    gl.drawArrays(gl.TRIANGLES,0,6); gl.disableVertexAttribArray(locations.screen);
  }
  resize();
  return { draw, resize, upgrade(index,image){ upload(textures[index],image); }, destroy(){ textures.forEach(t=>gl.deleteTexture(t)); gl.deleteTexture(scene);gl.deleteFramebuffer(target);gl.deleteBuffer(mesh);gl.deleteBuffer(screen);gl.deleteProgram(cards);gl.deleteProgram(composite); } };
}

export function setupTunnel(root) {
  const canvas = root.querySelector('.landing-tunnel-canvas');
  const toggle = root.querySelector('.landing-tunnel-toggle');
  const status = root.querySelector('.landing-tunnel-status');
  const controller = new AbortController(), { signal } = controller;
  const on = (element,event,handler,options={}) => element.addEventListener(event,handler,{...options,signal});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer, disposed=false, visible=true, frame=0, previousTime=0, offset=0, velocity=0, direction=1;
  let fold=0, foldVelocity=0, pointer=null, paused=reduced.matches, ready=false;
  let entranceTime=reduced.matches?GALLERY_ENTRANCE_DURATION:0;
  let entranceStarted=false, entranceTravel=true;
  // setup runs in the same task as markup insertion: do not flash the complete
  // static gallery before its first animated frame. Failure restores it below.
  root.classList.add('gallery-entrance-pending');
  root.dataset.entranceState='loading';
  const loadingTimeout=setTimeout(()=>{if(!ready&&!disposed)fail();},4000);
  const images = [];
  const updateToggle = () => {
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.setAttribute('aria-label', paused?'播放画廊动画':'暂停画廊动画');
    root.classList.toggle('is-paused',paused);
  };
  function render(time) {
    frame=0;
    if(!renderer || !visible || document.hidden || disposed) return;
    const elapsed=Math.max(0,previousTime?(time-previousTime)/1000:1/60);
    const dt=Math.min(.033,elapsed);previousTime=time;
    entranceTime=Math.min(GALLERY_ENTRANCE_DURATION,entranceTime+elapsed);
    if(!pointer){
      const target=paused?0:SPEED*direction*galleryEntrance(entranceTime).drift;
      velocity=target+(velocity-target)*Math.exp(-dt/.7);
      offset+=velocity*dt;
    }
    const desired=reduced.matches?0:Math.sign(velocity)*Math.PI/6*clamp((Math.abs(velocity)-1.3)/13.2,0,1);
    // Critically damped hinge response; no persistent tilt after motion settles.
    const acceleration=81*(desired-fold)-18*foldVelocity;
    foldVelocity+=acceleration*dt;fold+=foldVelocity*dt;
    // Keep card identities stable while their reveal is still staggered.
    if(entranceTime>=GALLERY_ENTRANCE_DURATION)offset=mod(offset,landingGames.length*PITCH);
    renderer.draw(offset,fold,entranceTime,entranceTravel);
    root.dataset.entranceState=entranceTime<GALLERY_ENTRANCE_DURATION?'entering':'complete';
    root.dataset.motionState=pointer?'dragging':paused?'paused':'playing';
    if(entranceTime<GALLERY_ENTRANCE_DURATION || !paused || pointer || Math.abs(velocity)>.002 || Math.abs(fold)>.001) frame=requestAnimationFrame(render);
  }
  function wake(){if(!frame && renderer && visible && !document.hidden && !disposed){previousTime=0;frame=requestAnimationFrame(render);}}
  function fail(){
    clearTimeout(loadingTimeout);ready=false;
    cancelAnimationFrame(frame);frame=0;
    const failedRenderer=renderer;renderer=null;
    try{failedRenderer?.destroy();}catch{/* A lost GPU context may already be released. */}
    root.classList.remove('tunnel-ready','gallery-entrance-pending');
    root.dataset.entranceState='fallback';toggle.hidden=true;
  }
  function initialize(){
    try {
      renderer=createRenderer(canvas,images);if(!renderer){fail();return;}
      // Context recovery restores the finished gallery, never replays entrance.
      if(entranceStarted)entranceTime=GALLERY_ENTRANCE_DURATION;
      renderer.draw(offset,fold,entranceTime,entranceTravel);
      entranceStarted=true;ready=true;clearTimeout(loadingTimeout);
      root.classList.add('tunnel-ready');root.classList.remove('gallery-entrance-pending');
      toggle.hidden=false;updateToggle();wake();
    }
    catch(error){console.warn('Gallery uses its static cover fallback:',error.message);fail();}
  }
  // Start from the first decoded copy of each cover. A slow full-size PNG
  // upgrades only its texture, without restarting the camera or the timeline.
  async function decode(src) {
    if(!src)throw new Error('Missing preview');
    const image=new Image();
    image.src=src;
    await image.decode();
    return image;
  }
  const previews=import('./landing-cover-previews.js');
  Promise.all(landingGames.map(async (game,index)=>{
    const full=decode(`./assets/${game.image}`);
    const small=previews.then(module=>decode(module.previews[game.image]));
    images[index]=await Promise.any([full,small]);
    full.then(image=>{
      if(disposed||images[index]===image)return;
      images[index]=image;
      renderer?.upgrade(index,image);
      wake();
    }).catch(()=>{/* Keep the preview if the original cannot be loaded. */});
  })).then(()=>{if(!disposed)initialize();}).catch(()=>{if(!disposed)fail();});
  function takeOverEntrance(){
    // Drag/keyboard takes over at the currently rendered position. Size and
    // cover reveal still finish smoothly instead of snapping to full size.
    if(!entranceTravel)return;
    offset+=galleryEntrance(entranceTime).travel*PITCH;
    entranceTravel=false;
  }
  function finishEntrance(){
    takeOverEntrance();
    entranceTime=GALLERY_ENTRANCE_DURATION;
    root.dataset.entranceState='complete';
  }
  on(toggle,'click',event=>{event.stopPropagation();paused=!paused;if(paused)velocity=0;updateToggle();wake();});
  on(root,'pointerdown',event=>{
    if(!ready || event.target.closest('button') || event.button!==0 || !event.isPrimary) return;
    takeOverEntrance();
    root.focus({preventScroll:true});
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,time:performance.now(),speed:0,dragged:false,touch:event.pointerType==='touch'};
    velocity=0;
    if(!pointer.touch)root.setPointerCapture(event.pointerId);
    wake();
  });
  on(root,'pointermove',event=>{
    if(!pointer || pointer.id!==event.pointerId)return;
    const now=performance.now(), dx=event.clientX-pointer.lastX;
    if(!pointer.dragged){
      if(Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)<4)return;
      if(pointer.touch && Math.abs(event.clientY-pointer.y)>Math.abs(event.clientX-pointer.x)){pointer=null;wake();return;}
      pointer.dragged=true;root.setPointerCapture(event.pointerId);root.classList.add('is-dragging');
    }
    const distance=-dx*(7.5*CARD_WIDTH/1.8)/root.clientWidth;
    const dt=Math.max(.008,(now-pointer.time)/1000);
    offset+=distance;pointer.speed=.6*pointer.speed+.4*distance/dt;velocity=clamp(pointer.speed,-49,49);
    pointer.lastX=event.clientX;pointer.time=now;wake();
  });
  const release=event=>{
    if(!pointer || pointer.id!==event.pointerId)return;
    const dragged=pointer.dragged;
    velocity=!reduced.matches && dragged && performance.now()-pointer.time<90?clamp(pointer.speed,-49,49):0;
    if(Math.abs(velocity)>.05)direction=Math.sign(velocity);
    pointer=null;root.classList.remove('is-dragging');
    if(root.hasPointerCapture(event.pointerId))root.releasePointerCapture(event.pointerId);
    status.textContent=`${landingGames[mod(Math.round(offset/PITCH)+3,landingGames.length)].name}`;wake();
  };
  on(root,'pointerup',release);on(root,'pointercancel',event=>{if(pointer)pointer.speed=0;release(event);});
  on(root,'lostpointercapture',release);
  on(root,'keydown',event=>{
    if(event.target!==root)return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      takeOverEntrance();
      event.preventDefault();direction=event.key==='ArrowRight'?1:-1;
      if(reduced.matches){offset+=direction*PITCH;velocity=0;}else velocity=direction*5.5*CARD_WIDTH/1.8;
      wake();
    }else if(event.key===' '){event.preventDefault();paused=!paused;velocity=0;updateToggle();wake();}
  });
  // Wheel remains native: the reference does not hijack page/trackpad scrolling.
  on(reduced,'change',()=>{if(reduced.matches)finishEntrance();paused=reduced.matches;velocity=paused?0:SPEED;fold=foldVelocity=0;updateToggle();wake();});
  on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();});
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else{cancelAnimationFrame(frame);frame=0;}},{threshold:0});intersection.observe(root);
  const resize=new ResizeObserver(()=>{if(renderer){try{renderer.resize();wake();}catch{fail();}}});resize.observe(root);
  on(canvas,'webglcontextlost',event=>{event.preventDefault();renderer=null;fail();});
  on(canvas,'webglcontextrestored',()=>{if(!disposed)initialize();});
  updateToggle();
  return ()=>{disposed=true;clearTimeout(loadingTimeout);controller.abort();cancelAnimationFrame(frame);intersection.disconnect();resize.disconnect();renderer?.destroy();root.classList.remove('tunnel-ready','gallery-entrance-pending');};
}
