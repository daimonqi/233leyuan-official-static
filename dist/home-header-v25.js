export function initHeaderLayout() {
  const header = document.querySelector('.site-header');
  const sidebar = document.getElementById('sidebar');
  const downloads = header?.querySelector('.header-downloads');
  if (!sidebar || !downloads || header.querySelector('.tablet-menu-toggle')) return;
  const actions = downloads.parentElement;
  const tablet = matchMedia('(744px <= width < 1024px)');
  const menu = document.createElement('button');
  menu.className = 'tablet-menu-toggle';
  menu.type = 'button';
  menu.setAttribute('aria-controls', sidebar.id);
  menu.innerHTML = '<img src="./assets/2dd18967-bb71-46ef-ac81-9cf7cff85198.svg" alt="" width="24" height="24">';
  header.querySelector('.brand-area').prepend(menu);
  for (const button of downloads.querySelectorAll('button')) {
    button.setAttribute('aria-label', button.textContent.trim());
  }

  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '收起菜单' : '展开菜单');
    sidebar.inert = tablet.matches && !open;
    document.body.classList.toggle('tablet-menu-open', open);
  }
  function layout() {
    // Move the live buttons, retaining their existing download actions.
    if (tablet.matches) sidebar.append(downloads);
    else actions.prepend(downloads);
    setOpen(false);
  }
  menu.addEventListener('click', event => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    setOpen(open);
    if (open && !event.detail) {
      sidebar.querySelector('.nav-group:not([hidden]) .nav-item')?.focus({ preventScroll:true });
    }
  });
  const outside = event => {
    if (tablet.matches && !sidebar.inert && !menu.contains(event.target) && !sidebar.contains(event.target)) setOpen(false);
  };
  document.addEventListener('focusin', outside);
  document.addEventListener('pointerdown', outside);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !tablet.matches || sidebar.inert) return;
    setOpen(false);
    menu.focus({ preventScroll:true });
  });
  sidebar.addEventListener('click', event => {
    if (tablet.matches && event.target.closest('.nav-item,[data-download-platform]')) setOpen(false);
  });
  tablet.addEventListener('change', layout);
  layout();
}
