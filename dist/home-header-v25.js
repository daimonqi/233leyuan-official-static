export function initHeaderLayout() {
  const header = document.querySelector('.site-header');
  const sidebar = document.getElementById('sidebar');
  const downloads = header?.querySelector('.header-downloads');
  if (!sidebar || !downloads || header.querySelector('.tablet-menu-toggle')) return;
  for (const button of downloads.querySelectorAll('button')) {
    button.setAttribute('aria-label',button.textContent.trim());
  }
}
