// Official activity snapshots supplied by the Figma design, dated 2026-11-26.
// Date filtering is local; participation opens the corresponding official post.
const EVENT_ASSETS = {
  arrow: './assets/1d11bef7-5256-4683-92ef-06f38587039b.svg',
  entry: './assets/f92376ea-5fc7-487d-a57d-ccb0cc1c0004.svg',
  direction: './assets/5d9eee43-f6fd-418d-b8da-62b08dcc6652.svg',
  calendar: './assets/d79fe942-1e87-4a11-b80e-f2977e186e55.svg'
};

export const siteEvents = [
  { id: '2123353516025339904', game: '漫画群星：大集结', type: '预约福利', title: '预约漫画群星，领乐币福利', description: '预约游戏并参与评论或话题互动，抽 20 位玩家送 50 乐币。', start: '2026-11-23', end: '2026-12-30', image: './assets/5543ebea-04e1-4fb4-8fa7-3f84c5c8a5c2.png' },
  { id: '2120807031205658624', game: '头号禁区', type: '互动有奖', title: '聊聊搜打撤打法，赢 100 乐币', description: '完成预约并分享搜打撤思路，抽 20 位玩家送 100 限时乐币。', start: '2026-11-12', end: '2026-11-30', image: './assets/3818b7ac-9b58-4c2a-a7f3-92f9d3611327.png' },
  { id: '2124137566151401472', game: '月球清洁工', type: '视频创作', title: '分享刷月球视频，瓜分 5000 乐币', description: '分享清洁瞬间或月球截图，参与发行人计划，单条最高可得 500 乐币。', start: '2026-11-21', end: '2026-12-21', image: './assets/dba1910d-6051-401a-ae9e-1d7eae349af3.png' },
  { id: '2124129111242240000', game: '沙威玛传奇', type: '视频创作', title: '科学卷饼指南，瓜分 5000 乐币', description: '录制并分享卷饼实况，参与发行人计划，单条最高可得 500 乐币。', start: '2026-11-21', end: '2026-12-21', image: './assets/8f5bd071-4b23-442d-ad9e-c3aaeb77b9a1.png' },
  { id: '2121589098094653440', game: '星露谷物语', type: '晒图有奖', title: '晒出星露谷农场，分享装修好礼', description: '分享农场照片参与抽奖，或投稿发行人计划，赢取乐币与会员奖励。', start: '2026-11-14', end: '2026-12-01', image: './assets/111af62f-a9fb-40f7-b3c5-2bf5f774c624.png' },
  { id: '2121567768559464448', game: '欧洲卡车模拟器3', type: '晒图有奖', title: '分享卡车皮肤，赢取乐币好礼', description: '晒出喜爱的模组皮肤，参与评论抽奖或发行人计划，赢取乐币与会员。', start: '2026-11-13', end: '2026-12-01', image: './assets/9211bd16-4917-44d9-9c56-b9def51049a3.png' }
];

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const dateKey = date => date.toISOString().slice(0, 10);
const dateObject = key => new Date(`${key}T12:00:00Z`);
const shortDate = key => `${Number(key.slice(5, 7))}月${key.slice(8)}日`;
const readableDate = key => `${key.slice(0, 4)}年${shortDate(key)}`;
const beijingToday = () => {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = type => parts.find(value => value.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
};

export const eventsForDate = key => siteEvents.filter(event => !key || (event.start <= key && event.end >= key));

// The requested prototype keeps its Beijing-date snapshot and eight-day page range.
export const eventCalendar = Object.freeze({ start: '2026-10-01', end: '2027-01-04', initial: '2026-11-26', pageSize: 8 });
const daysBetween = (start, end) => Math.round((dateObject(end) - dateObject(start)) / 86400000);
const addDays = (key, count) => { const date = dateObject(key); date.setUTCDate(date.getUTCDate() + count); return dateKey(date); };
const clampDate = key => key < eventCalendar.start ? eventCalendar.start : key > eventCalendar.end ? eventCalendar.end : key;
const lastPageStart = addDays(eventCalendar.end, 1 - eventCalendar.pageSize);
export const eventPageStart = key => addDays(eventCalendar.start, Math.floor(daysBetween(eventCalendar.start, clampDate(key)) / eventCalendar.pageSize) * eventCalendar.pageSize);
export const eventDatePage = start => Array.from({ length: eventCalendar.pageSize }, (_, index) => addDays(eventPageStart(start), index));
export const shiftEventPage = (start, direction) => eventPageStart(addDays(start, direction * eventCalendar.pageSize));

export function calendarDates(year, month) {
  const first = new Date(Date.UTC(year, month, 1, 12));
  first.setUTCDate(1 - ((first.getUTCDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(first);
    date.setUTCDate(first.getUTCDate() + index);
    return { key: dateKey(date), day: date.getUTCDate(), currentMonth: date.getUTCMonth() === month };
  });
}

function eventCard(event, today) {
  const status = today < event.start ? '即将开始' : today > event.end ? '已结束' : '进行中';
  return `<a class="e-card" href="https://www.233leyuan.com/post-detail/${event.id}" target="_blank" rel="noopener noreferrer" data-event-id="${event.id}" data-event-status="${status}" aria-label="${esc(event.title)}，查看官方活动（新窗口）">
    <div class="e-cover"><img src="${event.image}" alt="${esc(event.game)}活动封面" loading="lazy" decoding="async"></div>
    <div class="e-info"><p class="e-meta"><span>${esc(event.game)}</span><span aria-hidden="true">·</span><span>${esc(event.type)}</span></p><h3>${esc(event.title)}</h3><p class="e-description">${esc(event.description)}</p><div class="e-divider"></div><div class="e-footer"><p><time datetime="${event.start}">${shortDate(event.start)}</time> – <time datetime="${event.end}">${shortDate(event.end)}</time></p><span class="e-entry-space" aria-hidden="true"></span><span class="e-icon" aria-hidden="true"><img src="${EVENT_ASSETS.entry}" alt=""></span><span class="e-icon e-entry-direction" aria-hidden="true"><img src="${EVENT_ASSETS.direction}" alt=""></span></div></div>
  </a>`;
}

function calendarGrid(pageStart, selected, focusKey) {
  const dates = eventDatePage(pageStart);
  const focusDate = dates.includes(focusKey) ? focusKey : dates.includes(selected) ? selected : dates[0];
  return dates.map(key => {
    const active = key === selected;
    const isToday = key === eventCalendar.initial;
    const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][dateObject(key).getUTCDay()];
    return `<button type="button" class="e-day${active ? ' is-selected' : ''}" data-event-date="${key}" tabindex="${key === focusDate ? 0 : -1}" aria-label="${readableDate(key)}，${eventsForDate(key).length}场活动" aria-pressed="${active}"><span>${key.slice(5).replace('-', '.')}</span><span>${isToday ? '今日' : weekday}</span></button>`;
  }).join('');
}

const selectionSummary = selected => `${selected ? shortDate(selected) : '全部活动'} · ${eventsForDate(selected).length} 场活动`;

export function renderEventsSection() {
  const today = beijingToday();
  const selected = eventCalendar.initial;
  return `<section id="events" class="e-section" aria-labelledby="events-title" data-node-id="40154:7996"><header class="e-heading"><h2 id="events-title">站内活动</h2><p>发现游戏福利与创作活动</p><p class="e-selection-summary" data-events-selection role="status" aria-live="polite">${selectionSummary(selected)}</p></header><div class="e-layout"><div class="e-calendar" aria-label="活动日期筛选，按北京时间"><button type="button" class="e-today" data-events-today><span class="e-calendar-icon" aria-hidden="true"><img src="${EVENT_ASSETS.calendar}" alt=""></span><span>今天</span></button><div class="e-date-page"><button type="button" class="e-page-arrow e-previous" data-events-page="-1" aria-label="上一组日期"><span class="e-icon"><img src="${EVENT_ASSETS.arrow}" alt=""></span></button><div class="e-dates" role="group" aria-label="日期选择：2026年11月26日至2026年12月03日">${calendarGrid(selected, selected)}</div><button type="button" class="e-page-arrow" data-events-page="1" aria-label="下一组日期"><span class="e-icon"><img src="${EVENT_ASSETS.arrow}" alt=""></span></button></div><button type="button" class="e-all-events" data-events-clear aria-pressed="false">全部活动</button></div><div class="e-results"><div class="e-grid">${eventsForDate(selected).map(event => eventCard(event, today)).join('')}</div><div class="e-empty" hidden><h3>这一天暂无活动</h3><p>换个日期看看，或查看全部活动</p><button type="button" data-events-clear>全部活动</button></div></div></div></section>`;
}

let cleanupEvents;
export function setupEvents() {
  cleanupEvents?.();
  const section = document.getElementById('events');
  if (!section) return;
  const controller = new AbortController();
  const today = beijingToday();
  let pageStart = eventCalendar.initial;
  let selected = eventCalendar.initial;
  const dates = section.querySelector('.e-dates');
  const results = section.querySelector('.e-grid');
  const empty = section.querySelector('.e-empty');
  const selection = section.querySelector('[data-events-selection]');
  const pageButtons = [...section.querySelectorAll('[data-events-page]')];

  function updateCalendar(focusKey) {
    dates.innerHTML = calendarGrid(pageStart, selected, focusKey);
    dates.setAttribute('aria-label', `日期选择：${readableDate(pageStart)}至${readableDate(addDays(pageStart, eventCalendar.pageSize - 1))}`);
    pageButtons.forEach(button => { button.disabled = Number(button.dataset.eventsPage) < 0 ? pageStart === eventCalendar.start : pageStart === lastPageStart; });
    section.querySelector('.e-all-events').setAttribute('aria-pressed', String(!selected));
    if (focusKey) {
      const button = dates.querySelector(`[data-event-date="${focusKey}"]`);
      button?.focus({ preventScroll: true });
      if (button) {
        if (button.offsetLeft < dates.scrollLeft) dates.scrollLeft = button.offsetLeft;
        else if (button.offsetLeft + button.offsetWidth > dates.scrollLeft + dates.clientWidth) dates.scrollLeft = button.offsetLeft + button.offsetWidth - dates.clientWidth;
      }
    }
  }

  function updateResults() {
    const filtered = eventsForDate(selected);
    results.innerHTML = filtered.map(event => eventCard(event, today)).join('');
    results.hidden = filtered.length === 0;
    empty.hidden = filtered.length !== 0;
    selection.textContent = selectionSummary(selected);
  }

  function showDate(key, filter, focus) {
    key = clampDate(key);
    pageStart = eventPageStart(key);
    if (filter) selected = key;
    updateCalendar(focus ? key : null);
    if (filter) updateResults();
  }

  section.addEventListener('click', event => {
    const date = event.target.closest('[data-event-date]');
    if (date) { showDate(date.dataset.eventDate, true, true); return; }
    const pageButton = event.target.closest('[data-events-page]');
    if (pageButton) {
      pageStart = shiftEventPage(pageStart, Number(pageButton.dataset.eventsPage));
      dates.scrollLeft = 0;
      updateCalendar();
      return;
    }
    if (event.target.closest('[data-events-today]')) { showDate(eventCalendar.initial, true, false); dates.scrollLeft = 0; return; }
    if (event.target.closest('[data-events-clear]')) {
      selected = null;
      updateCalendar();
      updateResults();
      section.querySelector('.e-calendar [data-events-clear]')?.focus({ preventScroll: true });
    }
  }, { signal: controller.signal });

  dates.addEventListener('keydown', event => {
    const button = event.target.closest('[data-event-date]');
    if (!button) return;
    const date = dateObject(button.dataset.eventDate);
    const position = daysBetween(pageStart, button.dataset.eventDate);
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -position, End: eventCalendar.pageSize - 1 - position };
    if (Object.hasOwn(offsets, event.key)) date.setUTCDate(date.getUTCDate() + offsets[event.key]);
    else if (event.key === 'PageUp' || event.key === 'PageDown') {
      const day = date.getUTCDate();
      date.setUTCDate(1);
      date.setUTCMonth(date.getUTCMonth() + (event.key === 'PageUp' ? -1 : 1));
      const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
      date.setUTCDate(Math.min(day, last));
    } else return;
    event.preventDefault();
    showDate(dateKey(date), false, true);
    dates.querySelectorAll('[data-event-date]').forEach(node => { node.tabIndex = node === document.activeElement ? 0 : -1; });
  }, { signal: controller.signal });

  cleanupEvents = () => controller.abort();
  return cleanupEvents;
}
