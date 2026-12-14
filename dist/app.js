import { initDiscoveryLayout } from './home-discovery-v25.js';
import { initHeaderLayout } from './home-header-v25.js';
import { renderDaily, setupDaily } from './daily.js?v=1210-empty';
import { renderPosts } from './home-posts.js?v=1207b';
import { renderRanks, setupRanks } from './home-ranks.js?v=1214-r25';
import { renderNewsFooter } from './home-news.js?v=1214-r25';
import { renderLanding, renderLandingCategories, setupLandingMotion } from './landing.js?v=1214-r25';
import { setupLandingCategories } from './landing-categories.js';
import { renderHero, renderPopularCategories, renderDiscovery } from './sections-upper.js?v=1214-r25';
import { renderTheme, renderCreators } from './sections-lower.js?v=1214-r25';
import { renderWorkshop, setupCreationSections } from './creation-sections.js?v=1214-r25';
import { setupNavigation } from './navigation.js?v=1214-r25';
import { setupLandingControlsMotion } from './landing-controls-motion.js';
import { setupHeroMedia } from './hero-media.js';
import { setupMediaLoading } from './loading.js';
import { setupInteractions } from './interactions.js?v=1214-r25';
import { setupSectionMotion } from './section-motion.js?v=1208-footer';
import { setupPageScrollbar } from './page-scrollbar.js';
import { setupGameGridMotion } from './game-grid-motion.js?v=1207-scroll-fix';
import { setupCreatorCarousel } from './creator-carousel.js?v=1214-r25';

const section = content => `<div class="home-section">${content}</div>`;
const main = document.querySelector('#main');
main.innerHTML = renderLanding() + section(`<div class="landing-directory" data-node-id="41373:9609">${renderLandingCategories()}${renderPopularCategories()}</div>`) +
  `<div class="c-creation-hub" data-node-id="41927:33563">${renderCreators()}${renderWorkshop()}</div>` + section(`<div class="recommendation" data-node-id="41254:9274"><h2 class="u-heading"><span>为你推荐</span><img src="./assets/de8dd39c-dcc3-4282-b9d8-8665d34c91ce.svg" alt=""></h2>${renderHero()}</div>`) +
  renderDaily() + section(renderTheme('friends')) + renderPosts() + section(renderDiscovery()) +
  section(renderTheme('story')) + section(renderRanks()) + section(renderTheme('brain')) +
  section(renderTheme('create')) + section(renderTheme('relax')) + renderNewsFooter();
setupDaily();
setupRanks();
setupNavigation();
initHeaderLayout();
setupLandingControlsMotion();
setupMediaLoading(main);
main.setAttribute('aria-busy', 'false');
setupLandingMotion();
setupHeroMedia();
setupCreationSections();
setupCreatorCarousel(main);
setupInteractions();
setupLandingCategories();
initDiscoveryLayout();
setupSectionMotion(main);
setupGameGridMotion(main);
setupPageScrollbar();

if (location.hash === '#templates') {
  // Align after the upper carousels have measured their content.
  const alignTemplates = () => requestAnimationFrame(() => {
    if (location.hash === '#templates') document.getElementById('templates')?.scrollIntoView({behavior:'instant'});
  });
  if (document.readyState === 'complete') alignTemplates();
  else window.addEventListener('load', alignTemplates, {once:true});
} else if (['#creators', '#daily', '#player-posts', '#rankings', '#news'].includes(location.hash)) {
  requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
}

// Attach to the existing controls only after the local homepage has rendered.
import('./navigation-adaptive.js?v=1214-r25');
import('./mobile-hero-carousel.js?v=1214-r25');
import('./mobile-search-page.js?v=1214-r25');
