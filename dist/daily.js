import { dailyData, TODAY } from './daily-game/data.js?v=1207-grid';

const asset = path => './daily-game/' + path.slice(2);
const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'short' });
const day = key => new Date(key + 'T12:00:00Z');
function shift(key, delta) {
  const date = day(key);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

const daysBetween = (a, b) => Math.round((day(b) - day(a)) / 86400000);
const dateLabel = key => key.slice(5).replace('-', '.') + ' ' + (key === TODAY ? '今日' : weekday.format(day(key)));

function renderCalendar(key) {
  const arrow = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path d="M7.2222 3.0556 14.1667 10 7.2222 16.9444" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const dates = Array.from({ length: 17 }, (_, i) => {
    const value = shift(key, i - 8);
    return `<button data-date="${value}" ${i === 8 ? 'aria-current="date"' : 'tabindex="-1"'}>${dateLabel(value)}</button>`;
  });
  return `<button data-date="${TODAY}">今天</button>
    <button data-shift="-1" aria-label="前一天">${arrow}</button>
    <div class="daily-date-window"><div class="daily-date-track">${dates.join('')}</div></div>
    <button data-shift="1" aria-label="后一天">${arrow}</button>
    <a class="daily-all" href="./daily-game/?date=${key}">查看所有</a>
    <a class="daily-trailer" href="https://www.233leyuan.com/game-trailer" target="_blank" rel="noopener" aria-label="游戏预告" title="游戏预告">
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="13" cy="13" r="9.5"/>
        <path d="M13 7.8V13L16.6 15.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </a>`;
}

function relativeSlot(index, count) {
  const slot = (index + count) % count;
  return slot > count / 2 ? slot - count : slot;
}

function renderDateBadge(key) {
  return `<time datetime="${key}"><span>${Number(key.slice(5, 7))}月</span>${Number(key.slice(8))}</time>`;
}

function renderGame(key, index, offset, neighbor = false) {
  const game = dailyData[key].games[index];
  const action = neighbor ? `data-neighbor="${key}" data-game-index="${index}" tabindex="-1" aria-label="切换到${game.title}"` : `data-index="${index}"`;
  return `
    <a class="daily-item" href="${game.href}" ${action} data-offset="${offset}" target="_blank" rel="noopener"
      style="--art:url('${asset(game.cover)}')">
      ${renderDateBadge(key)}
      <div class="daily-media">
        <img class="daily-art" src="${asset(game.icon)}" alt="" draggable="false">
        <img class="daily-wide" src="${asset(game.cover)}" alt="" draggable="false">
      </div>
      <div class="daily-info">
        <img src="${asset(game.icon)}" alt="" draggable="false">
        <div><b>${game.title}</b><p>${game.tags.join(' · ')}</p></div>
      </div>
    </a>`;
}

function nearbyGames(key, direction) {
  const dates = Object.keys(dailyData).filter(date => direction < 0 ? date < key : date > key).sort();
  if (direction < 0) dates.reverse();
  const result = [];
  for (const date of dates) {
    const count = dailyData[date].games.length;
    for (let i = 0; i < count && result.length < 2; i++) {
      const index = direction < 0 ? count - 1 - i : i;
      result.push(renderGame(date, index, direction * (result.length + 1), true));
    }
    if (result.length === 2) break;
  }
  return result.join('');
}

function renderCards(key) {
  const games = dailyData[key]?.games;
  if (games?.length) return games.map((_, i) => renderGame(key, i, relativeSlot(i, games.length))).join('');
  const art = ['adventure', 'sandbox', 'casual'].map(name =>
    `<span class="daily-empty-tile"><img src="./assets/discovery-current/${name}.png" alt="" draggable="false"></span>`
  ).join('');
  return nearbyGames(key, -1) + `<div class="daily-empty-card" data-offset="0" tabindex="0" role="group" aria-label="${key}，该日期暂无游戏">
    ${renderDateBadge(key)}<div aria-hidden="true">${art}</div><p>该日期暂无游戏</p>
  </div>` + nearbyGames(key, 1);
}

export function renderDaily() {
  return `<section id="daily" data-node-id="42869:48579" class="home-daily" aria-label="每日游戏" aria-roledescription="轮播">
    <canvas class="daily-grid" aria-hidden="true"></canvas>
    <div class="home-section"><h2>每日游戏<span lang="en">Daily</span></h2></div>
    <div class="daily-stage home-section">
      <div class="daily-viewport">
        <div class="daily-strip">
          <div class="daily-deck" data-day="${TODAY}" data-intro>${renderCards(TODAY)}</div>
        </div>
      </div>
      <button type="button" class="daily-edge" data-step="-1" aria-label="上一款游戏"></button>
      <button type="button" class="daily-edge" data-step="1" aria-label="下一款游戏"></button>
    </div>
    <div class="daily-dots" aria-label="选择游戏"></div>
    <nav class="daily-dates" aria-label="每日游戏日期">${renderCalendar(TODAY)}</nav>
  </section>`;
}

// Project evenly spaced meridians and rings onto a curved wall.
function setupGrid(root, reduced) {
  const canvas = root.querySelector('.daily-grid');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let pending = false;
  function draw() {
    pending = false;
    const {width, height, top, bottom} = canvas.getBoundingClientRect();
    if (!width || !height || top > innerHeight || bottom < 0) return;
    const ratio = Math.min(devicePixelRatio, 2);
    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const cell = Math.max(104, width / 9.3);
    const rowHeight = Math.min(cell, height * .225);
    const focal = cell / Math.tan(Math.PI / 20);
    const drift = reduced.matches ? 0 : (innerHeight / 2 - top - height / 2) / (innerHeight + height);
    const cx = width / 2;
    const cy = height * (.46 + drift * .065);
    const turn = drift * .045;
    ctx.beginPath();
    for (let i = -9; i < 9; i++) {
      const angle = (i + .5) * Math.PI / 20 + turn;
      const dx = focal * Math.tan(angle);
      if (Math.abs(dx) > cx + 2) continue;
      const x = cx + dx;
      const curl = dx * .135;
      ctx.moveTo(x + curl, -2);
      ctx.bezierCurveTo(x, height * .012, x, height * .025, x, height * .058);
      ctx.lineTo(x, height * .9);
      ctx.bezierCurveTo(x, height * .954, x + curl * .4, height * .966, x + curl * 1.45, height + 2);
    }
    const rows = Math.ceil(height / rowHeight / 2) + 1;
    for (let i = -rows; i < rows; i++) {
      const dy = (i + .5) * rowHeight;
      for (let x = 0; x < width + 8; x += 8) {
        const depth = Math.hypot(1, (x - cx) / focal);
        const y = cy + dy * (1 + .72 * (depth - 1));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = 'rgba(36, 38, 44, .085)';
    ctx.stroke();
  }
  function requestDraw() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }
  new ResizeObserver(requestDraw).observe(root);
  new IntersectionObserver(requestDraw).observe(root);
  window.addEventListener('scroll', requestDraw, {passive:true});
  reduced.addEventListener('change', requestDraw);
  requestDraw();
}

export function setupDaily() {
  const root = document.querySelector('.home-daily');
  let deck = root.querySelector('.daily-deck');
  const dots = root.querySelector('.daily-dots');
  const dock = root.querySelector('.daily-dates');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  setupGrid(root, reduced);
  let active = 0;
  let playback;
  let visible = false;
  let start;
  let rolling = false;
  const stage = deck.parentElement;
  const motion = {duration:550, easing:'cubic-bezier(.22,.8,.24,1)'};

  function revealOnce() {
    if (!deck.hasAttribute('data-intro')) return;
    deck.removeAttribute('data-intro');
    if (reduced.matches) return;
    for (const card of deck.querySelectorAll('.daily-item:not([data-offset="0"])')) {
      card.animate([
        {transform:'translate(-50%, -50%)', opacity:0},
        {opacity:1, offset:.45},
        {transform:getComputedStyle(card).transform, opacity:1}
      ], {...motion, id:'daily-reveal', delay:Math.abs(Number(card.dataset.offset)) === 2 ? 80 : 0, fill:'backwards'});
    }
  }

  function clearTransientCards() {
    for (const ghost of stage.querySelectorAll('.is-leaving')) ghost.remove();
    for (const animation of deck.getAnimations({subtree:true})) {
      if (animation.id === 'daily-reveal' || animation.id === 'daily-entry') animation.cancel();
    }
    for (const card of deck.querySelectorAll('.is-entering')) card.classList.remove('is-entering');
  }

  function wrapAtEdge(card, offset, step) {
    // Keep the departing copy on its original side while the live card enters opposite it.
    const outgoing = card.cloneNode(true);
    outgoing.removeAttribute('data-index');
    outgoing.inert = true;
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.classList.add('is-leaving');
    stage.prepend(outgoing);
    const unit = deck.clientHeight / 480;
    // A four-game day has one fewer outer slot. Both ends still clear the deck.
    const edge = Math.max(deck.clientWidth / 2, 834 * unit);
    const stride = (270 + 12) * unit;
    const direction = Math.sign(step);
    const distance = (slot) => {
      const innerEdge = Math.abs(slot) === 2 ? 699 - 270 / 2 : 387 - 330 / 2;
      return Math.max(Math.abs(step) * stride, edge - innerEdge * unit);
    };
    const exitX = -direction * distance(Number(card.dataset.offset));
    const entryX = direction * distance(offset);
    const exit = outgoing.animate([
      {translate:'0px', opacity:1}, {translate:`${exitX}px`, opacity:0}
    ], {...motion, fill:'forwards'});
    exit.onfinish = () => outgoing.remove();
    card.classList.add('is-entering');
    card.dataset.offset = offset;
    const entrance = card.animate([
      {translate:`${entryX}px`, opacity:0}, {translate:'0px', opacity:1}
    ], {...motion, id:'daily-entry'});
    entrance.onfinish = () => card.classList.remove('is-entering');
  }

  function play() {
    if (!playback) return;
    if (!rolling && visible && !document.hidden && !reduced.matches && start == null &&
        !root.querySelector('.daily-dates:hover, .daily-item:hover, .daily-edge:hover, :focus-visible')) {
      playback.play();
    } else playback.pause();
  }

  function select(index, animate = true) {
    const cards = [...deck.querySelectorAll('.daily-item')];
    if (!cards.length || (animate && rolling)) return;
    const step = relativeSlot(index - active, cards.length);
    if (animate) {
      deck.removeAttribute('data-intro');
      clearTransientCards();
    }
    active = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      const offset = relativeSlot(i - active, cards.length);
      const wraps = Number(card.dataset.offset) - step !== offset;
      if (animate && wraps && !reduced.matches) wrapAtEdge(card, offset, step);
      else card.dataset.offset = offset;
      dots.children[i].style.order = offset;
      card.tabIndex = offset ? -1 : 0;
      card.setAttribute('aria-label', (offset ? '切换到' : '查看详情，') + card.querySelector('b').textContent);
      dots.children[i].setAttribute('aria-current', String(!offset));
    });
    playback?.cancel();
    if (cards.length > 1) {
      const fill = dots.children[active].firstElementChild;
      playback = fill.animate([{transform:'scaleX(0)'}, {transform:'scaleX(1)'}],
        {duration:5000, fill:'forwards'});
      playback.onfinish = event => {
        if (event.target === playback) select(active + 1);
      };
      play();
    }
  }

  const edges = root.querySelectorAll('.daily-edge');
  edges.forEach(button => button.addEventListener('click', () => {
    stepGame(Number(button.dataset.step));
  }));

  function refresh(index = 0) {
    playback?.cancel();
    playback = null;
    if (deck.querySelector('.daily-empty-card')) {
      active = 0;
      dots.replaceChildren();
      edges.forEach(button => {
        button.hidden = !deck.querySelector(`[data-neighbor][data-offset="${button.dataset.step}"]`);
      });
      return;
    }
    edges.forEach(button => { button.hidden = deck.children.length < 2; });
    dots.innerHTML = [...deck.querySelectorAll('.daily-item')].map((card, index) =>
      `<button data-index="${index}" aria-label="切换到${card.querySelector('b').textContent}"><span></span></button>`
    ).join('');
    select(index, false);
  }
  refresh();
  const dateWindow = dock.querySelector('.daily-date-window');
  const track = dateWindow.firstElementChild;
  let selected = TODAY;
  const pitch = () => track.firstElementChild.getBoundingClientRect().width;
  const position = el => parseFloat(getComputedStyle(el).translate) || 0;
  // CSS serializes fractional translations with reduced precision.
  const rowOffsets = new WeakMap();

  // Interrupt a running slide at the displayed position, including rapid reversals.
  function slide(el, from, duration, done) {
    el.getAnimations().filter(a => a.id === 'daily-slide').forEach(a => a.cancel());
    el.style.translate = '';
    if (reduced.matches || Math.abs(from) < .5) return done?.();
    const animation = el.animate([{translate:from + 'px'}, {translate:'0px'}],
      {id:'daily-slide', duration, easing:'cubic-bezier(.32,.08,.22,1)'});
    if (done) animation.onfinish = () => {
      if (animation.playState === 'finished') done();
    };
  }

  function scrollCalendar(key, delta, duration, keyboard) {
    const distance = position(track) + Math.max(-6, Math.min(6, delta)) * pitch();
    for (const [i, button] of [...track.children].entries()) {
      const value = shift(key, i - 8);
      button.dataset.date = value;
      button.textContent = dateLabel(value);
      button.tabIndex = i === 8 ? 0 : -1;
      if (i === 8) button.setAttribute('aria-current', 'date');
      else button.removeAttribute('aria-current');
    }
    dock.querySelector('.daily-all').href = './daily-game/?date=' + key;
    if (keyboard) track.children[8].focus({preventScroll:true});
    slide(track, distance, duration);
  }

  function openNeighbor(card) {
    if (!card || rolling) return;
    const key = card.dataset.neighbor;
    const gameIndex = Number(card.dataset.gameIndex);
    const offset = Number(card.dataset.offset);
    scrollCalendar(key, daysBetween(selected, key), motion.duration, false);
    clearTransientCards();
    const current = [...deck.children];
    const available = new Map(current.filter(el => el.dataset.neighbor === key)
      .map(el => [Number(el.dataset.gameIndex), el]));
    const fragment = document.createElement('template');
    fragment.innerHTML = renderCards(key);
    const incoming = [...fragment.content.children];
    for (const [i, item] of incoming.entries()) {
      const existing = available.get(i);
      if (existing) {
        // Keep the actual side card mounted as its icon expands to the cover.
        delete existing.dataset.neighbor;
        delete existing.dataset.gameIndex;
        existing.dataset.index = i;
        deck.append(existing);
      } else {
        item.dataset.offset = relativeSlot(i - gameIndex, incoming.length);
        deck.append(item);
        if (!reduced.matches) item.animate([{opacity:0}, {opacity:1}], {...motion, id:'daily-entry'});
      }
    }
    for (const old of current) {
      if (old.hasAttribute('data-index')) continue;
      if (reduced.matches) { old.remove(); continue; }
      old.inert = true;
      old.classList.add('is-leaving');
      old.style.zIndex = '0';
      stage.prepend(old);
      const exit = old.animate([{translate:'0px', opacity:1},
        {translate:-offset * stride() + 'px', opacity:0}], {...motion, fill:'forwards'});
      exit.onfinish = () => old.remove();
    }
    deck.dataset.day = selected = key;
    refresh(gameIndex);
  }

  function stepGame(step) {
    if (deck.querySelector('.daily-empty-card')) {
      openNeighbor(deck.querySelector(`[data-neighbor][data-offset="${step}"]`));
    } else select(active + step);
  }

  function goToDate(key, keyboard = false) {
    const delta = daysBetween(selected, key);
    if (!delta) return slide(track, position(track), 240);
    const steps = Math.min(6, Math.abs(delta));
    const direction = Math.sign(delta);
    const duration = 430 + 135 * steps;
    scrollCalendar(key, delta, duration, keyboard);

    deck.removeAttribute('data-intro');
    clearTransientCards();
    const bounds = deck.getBoundingClientRect();
    const unit = bounds.height / 480;
    const extent = (row, side) => {
      if (row.querySelector(`[data-offset="${side * 2}"]`)) return 834 * unit;
      if (row.querySelector(`[data-offset="${side}"]`)) return 552 * unit;
      return 210 * unit;
    };
    const previous = position(stage);
    const opacity = new Map();
    for (const row of stage.children) {
      opacity.set(row, Number(getComputedStyle(row).opacity));
      row.getAnimations().filter(a => a.id === 'daily-tail').forEach(a => a.cancel());
    }
    let travel = 0;
    // Keep each intervening day on the strip until it has passed through the mask.
    for (let i = 1; i <= steps; i++) {
      const next = i === steps ? key : shift(selected, i * direction);
      if (next !== key && !dailyData[next]?.games.length) continue;
      const last = deck;
      last.inert = true;
      deck = [...stage.children].find(el => el.dataset.day === next);
      if (!deck) {
        deck = document.createElement('div');
        deck.className = 'daily-deck';
        deck.dataset.day = next;
        deck.innerHTML = renderCards(next);
        stage.append(deck);
      }
      const [left, right] = direction > 0 ? [last, deck] : [deck, last];
      travel += direction * (extent(left, 1) + 12 * unit + extent(right, -1));
      rowOffsets.set(deck, travel);
      deck.inert = true;
    }
    // Rebase the strip without resizing the rows or moving their 50% anchor.
    const from = previous + travel;
    for (const row of stage.children) {
      const x = row === deck ? 0 : (rowOffsets.get(row) ?? 0) - travel;
      rowOffsets.set(row, x);
      row.style.translate = x ? x + 'px' : '';
      // Only a neighbouring row may fade. Never fade the destination,
      // including when a quick reversal reuses a departing row.
      if (row === deck || reduced.matches) continue;
      // A short day has no second left slot. Ease its neighbour away at the
      // viewport edge instead of inserting a blank slot or popping it off.
      const tail = Math.abs(x) - extent(row, -Math.sign(x)) < bounds.width / 2;
      const startAlpha = opacity.get(row) ?? (Math.abs(x + from) - extent(row, -Math.sign(x + from)) < bounds.width / 2 ? 0 : 1);
      if (tail || startAlpha < 1) {
        row.animate([
          {opacity:startAlpha}, {opacity:1, offset:.16},
          {opacity:1, offset:.54}, {opacity:tail ? 0 : 1, offset:.94},
          {opacity:tail ? 0 : 1}
        ], {id:'daily-tail', duration, fill:'forwards'});
      }
    }
    deck.inert = false;
    selected = key;
    rolling = true;
    refresh();
    slide(stage, from, duration, () => {
      for (const row of [...stage.children]) if (row !== deck) row.remove();
      rolling = false;
      play();
    });
  }

  dock.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) goToDate(button.dataset.date || shift(selected, Number(button.dataset.shift)), !event.detail);
  });
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    goToDate(shift(selected, event.key === 'ArrowLeft' ? -1 : 1), true);
  });

  function enableDrag(area, strip, limit, settle) {
    let moved = false;
    let origin = 0;
    area.addEventListener('dragstart', event => event.preventDefault());
    area.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary || start || (rolling && strip === stage)) return;
      moved = false;
      start = {id:event.pointerId, area, x:event.clientX, y:event.clientY};
      playback?.pause();
    });
    area.addEventListener('pointermove', event => {
      if (start?.area !== area || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      if (!moved) {
        if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(event.clientY - start.y)) return;
        moved = true;
        area.setPointerCapture(event.pointerId);
        area.classList.add('is-dragging');
        origin = position(strip);
        strip.getAnimations().filter(a => a.id === 'daily-slide').forEach(a => a.cancel());
      }
      const max = limit();
      strip.style.translate = Math.max(-max, Math.min(max, origin + dx)) + 'px';
    });
    function release(event) {
      if (start?.area !== area || start.id !== event.pointerId) return;
      start = null;
      area.classList.remove('is-dragging');
      if (moved) settle(position(strip), event.type !== 'pointerup');
      play();
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture','pointerleave']) area.addEventListener(type, release);
    area.addEventListener('click', event => {
      if (!moved || !event.detail) return;
      moved = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
  }
  enableDrag(dateWindow, track, () => 5 * pitch(), (dx, cancelled) => {
    goToDate(shift(selected, cancelled ? 0 : -Math.round(dx / pitch())));
  });
  const viewport = stage.parentElement;
  const stride = () => deck.getBoundingClientRect().height * 387 / 480;
  enableDrag(viewport, stage, stride, (dx, cancelled) => {
    const change = !cancelled && Math.abs(dx) > Math.min(48, stride() * .22);
    if (change) stepGame(-Math.sign(dx));
    slide(stage, dx, change ? motion.duration : 240);
  });
  root.addEventListener('click', event => {
    const neighbor = event.target.closest('[data-neighbor]');
    if (neighbor) {
      event.preventDefault();
      openNeighbor(neighbor);
      return;
    }
    const card = event.target.closest('[data-index]');
    if (!card) return;
    if (Number(card.dataset.index) !== active) {
      event.preventDefault();
      select(Number(card.dataset.index));
    }
  });
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    stepGame(event.key === 'ArrowLeft' ? -1 : 1);
    deck.querySelector('[data-offset="0"]')?.focus({ preventScroll: true });
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .25;
    if (visible) revealOnce();
    play();
  }, { threshold: .25 }).observe(root);
  for (const event of ['pointerover', 'pointerout', 'focusin', 'focusout']) {
    root.addEventListener(event, () => requestAnimationFrame(play));
  }
  reduced.addEventListener('change', play);
  document.addEventListener('visibilitychange', play);
}
