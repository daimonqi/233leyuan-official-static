import { cardMetadata, cardIdsByTitle } from './game-card-data.js';

export const resolveCardId = game => String(typeof game === 'object' ? (game.id || cardIdsByTitle[game.title] || '') : game);
export const getCardMetadata = game => cardMetadata[resolveCardId(game)];

export function renderGameRating(game) {
  const value = Number(getCardMetadata(game)?.rating);
  if (!Number.isFinite(value) || value <= 0 || value > 10) return '';
  return `<span class="game-card-rating" aria-label="评分 ${value.toFixed(1)} 分"><span class="game-card-star" aria-hidden="true"></span><span>${value.toFixed(1)}</span></span>`;
}

export function renderWorkshopBadge(game, priorityBadge = '', variant = 'label') {
  // A card has one badge slot. Promotional/status badges take precedence.
  if (priorityBadge) return priorityBadge;
  if (!getCardMetadata(game)?.workshop) return '';
  const compact = variant === 'icon';
  return `<span class="game-card-workshop${compact ? ' game-card-workshop--icon' : ''}"${compact ? ' role="img" aria-label="233工坊"' : ''}><img src="./assets/category-tabs/workshop-badge.svg" width="16" height="16" alt="">${compact ? '' : '<span class="game-card-workshop-label">233工坊</span>'}</span>`;
}
