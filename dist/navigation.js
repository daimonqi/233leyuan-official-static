import { setupNavigationHover } from './nav-hover-motion.js?v=1209vector';

let previousCleanup;

function setupHeaderDocking(header, signal) {
  const source = document.querySelector('.landing-search-actions');
  const searchBox = source?.querySelector('.search-box');
  const search = searchBox?.querySelector('input');
  const create = source?.querySelector('.landing-create');
  const searchDock = header?.querySelector('.header-search-dock');
  const createDock = header?.querySelector('.header-create-dock');
  const tools = header?.querySelector('.header-tools');
  if (!source || !searchBox || !search || !create || !searchDock || !createDock || !tools) return () => {};
  const createIcon = create.querySelector('img');
  const sourceIcon = createIcon?.getAttribute('src');
  create.setAttribute('aria-label', create.textContent.trim());

  let docked = false;
  let composing = false;
  let frame = 0;
  let notificationFrame = 0;
  let disposed = false;
  let initialized = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Map();
  const controls = [searchBox, create];

  const notifyLayout = () => window.dispatchEvent(new Event('search-layout-change'));
  function followAnimation() {
    notificationFrame = 0;
    if (disposed) return;
    notifyLayout();
    if (animations.size) notificationFrame = requestAnimationFrame(followAnimation);
  }
  function cancelMotion() {
    cancelAnimationFrame(notificationFrame);
    notificationFrame = 0;
    animations.forEach((animation, control) => {
      animation.onfinish = null;
      animation.oncancel = null;
      animation.cancel();
      control.classList.remove('header-control-revealing');
    });
    animations.clear();
  }
  function animateControls(toHeader, interrupted) {
    controls.forEach((control, index) => {
      if (typeof control.animate !== 'function') return;
      const initialClip = index === 0
        ? 'inset(-12px 46% -12px 46% round 12px)'
        : toHeader ? 'inset(-12px 96% -12px -12px round 12px)' : 'inset(-12px -12px -12px 96% round 12px)';
      // Reveal at the destination. Only the mask opens; text never stretches.
      const initial = interrupted[index] || {
        clipPath:initialClip,
        transform:`translateY(${toHeader ? 6 : -6}px)`,
        opacity:.5
      };
      control.classList.add('header-control-revealing');
      const animation = control.animate([
        initial,
        { clipPath:'inset(-12px -12px -12px -12px round 12px)', transform:'translateY(0)', opacity:1 }
      ], { duration:360, easing:'cubic-bezier(.22,1,.36,1)', fill:'both' });
      animations.set(control, animation);
      animation.onfinish = () => {
        if (animations.get(control) !== animation) return;
        animations.delete(control);
        control.classList.remove('header-control-revealing');
        animation.cancel();
        notifyLayout();
      };
    });
    followAnimation();
  }

  function moveControls(toHeader) {
    if (toHeader === docked) return;
    // Keep an interrupted reveal's openness, without carrying coordinates between slots.
    const interrupted = controls.map(control => {
      if (!animations.has(control)) return null;
      const style = getComputedStyle(control);
      return { clipPath:style.clipPath, transform:style.transform, opacity:style.opacity };
    });
    cancelMotion();
    const focused = document.activeElement;
    const restoreFocus = searchBox.contains(focused) || create.contains(focused);
    const selection = focused === search ? [search.selectionStart, search.selectionEnd, search.selectionDirection, search.scrollLeft] : null;
    // Reparenting may blur the input. Its focus handler must not reset open results.
    search.setAttribute('data-search-relocating', '');
    tools.hidden = !toHeader;
    searchDock.hidden = !toHeader;
    createDock.hidden = !toHeader;
    document.body.classList.toggle('header-search-docked', toHeader);
    (toHeader ? searchDock : source).append(searchBox);
    (toHeader ? createDock : source).append(create);
    if (createIcon && sourceIcon && createDock.dataset.iconSrc) {
      createIcon.setAttribute('src', toHeader ? createDock.dataset.iconSrc : sourceIcon);
    }
    docked = toHeader;
    if (restoreFocus && focused.isConnected) {
      focused.focus({ preventScroll: true });
      if (selection && selection[0] !== null && selection[1] !== null) {
        search.setSelectionRange(selection[0], selection[1], selection[2] || 'none');
        search.scrollLeft = selection[3];
      }
    }
    search.removeAttribute('data-search-relocating');
    if (!disposed && initialized && !reducedMotion.matches) animateControls(toHeader, interrupted);
    else if (!disposed) notificationFrame = requestAnimationFrame(followAnimation);
  }

  function update() {
    frame = 0;
    if (disposed || composing || search.hasAttribute('data-search-floating')) return;
    // Observe the retained 48px source slot, never the control that changes parents.
    moveControls(matchMedia("(width < 744px)").matches || source.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom);
  }
  function schedule() {
    if (!disposed && !frame) frame = requestAnimationFrame(update);
  }
  search.addEventListener('compositionstart', () => { composing = true; }, { signal });
  search.addEventListener('compositionend', () => { composing = false; schedule(); }, { signal });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) { cancelMotion(); notifyLayout(); }
  }, { signal });
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', schedule, { passive: true, signal });
  window.addEventListener('load', schedule, { signal });
  window.addEventListener('search-floating-change', () => {
    if (search.hasAttribute('data-search-floating')) cancelMotion();
    else schedule();
  }, { signal });
  const observer = new ResizeObserver(schedule);
  [source, header, source.closest('.landing')].filter(Boolean).forEach(node => observer.observe(node));
  document.fonts?.ready.then(schedule);
  update();
  initialized = true;
  return () => {
    disposed = true;
    observer.disconnect();
    cancelAnimationFrame(frame);
    cancelMotion();
    moveControls(false);
  };
}

export function setupNavigation() {
  previousCleanup?.();
  const toggle = document.querySelector('.sidebar-toggle');
  const menu = document.querySelector('#main-nav');
  const sidebar = document.querySelector('#sidebar');
  if (!toggle || !menu || !sidebar) return () => {};

  const controller = new AbortController();
  const { signal } = controller;
  setupNavigationHover(menu, signal);
  const tooltip = document.createElement('div');
  tooltip.id = 'sidebar-name-tooltip';
  tooltip.className = 'sidebar-name-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  document.body.append(tooltip);
  let tooltipTarget = null;
  const hideTooltip = () => {
    tooltipTarget?.removeAttribute('aria-describedby');
    tooltipTarget = null;
    tooltip.hidden = true;
  };
  const showTooltip = item => {
    if (!document.body.classList.contains('sidebar-collapsed')) return;
    hideTooltip();
    tooltipTarget = item;
    tooltip.textContent = item.getAttribute('aria-label');
    item.setAttribute('aria-describedby', tooltip.id);
    tooltip.hidden = false;
    const rect = item.getBoundingClientRect();
    tooltip.style.left = `${rect.right + 14}px`;
    tooltip.style.top = `${rect.top + rect.height / 2 - tooltip.offsetHeight / 2}px`;
  };
  const applyCollapsed = collapsed => {
    hideTooltip();
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    const action = collapsed ? '展开菜单' : '收起菜单';
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label', action);
  };
  const rail = matchMedia('(width >= 1024px)');
  const wide = matchMedia('(width >= 1920px)');
  const resetRail = () => applyCollapsed(rail.matches && (!wide.matches || window.scrollY > 24));
  rail.addEventListener('change', resetRail, { signal });
  wide.addEventListener('change', resetRail, { signal });
  document.addEventListener('pointerdown', event => {
    if (rail.matches && !wide.matches && !sidebar.contains(event.target)) applyCollapsed(true);
  }, { signal });

  toggle.addEventListener('click', () => {
    applyCollapsed(!document.body.classList.contains('sidebar-collapsed'));
  }, { signal });
  toggle.removeAttribute('title');
  const pager = menu.querySelector('.nav-pager');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let turning = false;
  const animateRows = (offset, entering) => {
    const rows = menu.querySelectorAll('.nav-group:not([hidden]) .nav-item');
    const rest = { opacity: 1, transform: 'translateY(0)' };
    const shifted = { opacity: 0, transform: 'translateY(' + offset + 'px)' };
    return Promise.allSettled(Array.from(rows, row => row.animate(
      entering ? [shifted, rest] : [rest, shifted],
      { duration: entering ? 180 : 100, easing: entering ? 'cubic-bezier(.2,.7,.3,1)' : 'ease-in' }
    ).finished));
  };
  pager?.addEventListener('click', async () => {
    if (turning) return;
    turning = true;
    const direction = menu.classList.contains('show-more') ? -1 : 1;
    const motion = !reduceMotion.matches && typeof menu.animate === 'function';
    hideTooltip();
    if (motion) await animateRows(-8 * direction, false);
    if (signal.aborted) return;
    hideTooltip();
    const more = menu.classList.toggle('show-more');
    menu.querySelectorAll('.nav-group').forEach(group => {
      group.hidden = group.hasAttribute('data-more') !== more;
    });
    const label = more ? '上一页' : '更多栏目';
    pager.setAttribute('aria-label', label);
    pager.querySelector('.nav-label').textContent = label;
    menu.scrollTop = 0;
    if (motion) await animateRows(12 * direction, true);
    turning = false;
  }, { signal });
  menu.querySelectorAll('.nav-item, .nav-pager').forEach(item => {
    item.removeAttribute('title');
    item.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') showTooltip(item);
    }, { signal });
    item.addEventListener('pointerleave', hideTooltip, { signal });
    item.addEventListener('focus', () => {
      if (item.matches(':focus-visible')) showTooltip(item);
    }, { signal });
    item.addEventListener('blur', hideTooltip, { signal });
  });
  sidebar.addEventListener('keydown', event => {
    if (event.key === 'Escape' && rail.matches) {
      hideTooltip();
      if (!document.body.classList.contains('sidebar-collapsed')) {
        applyCollapsed(true);
        toggle.focus({ preventScroll: true });
      }
      event.preventDefault();
    }
  }, { signal });
  const updateHeader = () => document.body.classList.toggle('header-scrolled', window.scrollY > 24);
  const updateViewportWidth = () => document.documentElement.style.setProperty('--site-viewport-width', `${document.documentElement.clientWidth}px`);
  let lastScrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    const nextScrollY = window.scrollY;
    if (nextScrollY !== lastScrollY) {
      hideTooltip();
      // Keep the top-of-home menu open, including when scrolling back to it.
      if (nextScrollY <= 24 && lastScrollY > 24 && wide.matches) applyCollapsed(false);
      else if (rail.matches && nextScrollY > 24 && !document.body.classList.contains('sidebar-collapsed')) applyCollapsed(true);
      lastScrollY = nextScrollY;
    }
    updateHeader();
  }, { passive: true, signal });
  window.addEventListener('resize', updateViewportWidth, { passive: true, signal });
  window.addEventListener('resize', hideTooltip, { passive: true, signal });
  updateViewportWidth();
  updateHeader();
  resetRail();
  document.body.classList.add('sidebar-ready');

  const cleanupDocking = setupHeaderDocking(document.querySelector('.site-header'), signal);
  previousCleanup = () => { hideTooltip(); tooltip.remove(); controller.abort(); cleanupDocking(); };
  return previousCleanup;
}

