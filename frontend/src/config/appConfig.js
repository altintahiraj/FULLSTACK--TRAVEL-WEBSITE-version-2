export const HERO_PAGES = [
  '/',
  '/holidays',
  '/city-breaks',
  '/destinations',
  '/contact',
  '/deals',
  '/search',
  '/favourites',
  '/wishlist',
  '/ai-planner',
  '/map',
  '/carbon',
  '/budget',
  '/mood',
];

export function isHeroPagePath(pathname) {
  return HERO_PAGES.some(path =>
    path === '/' ? pathname === '/' : pathname.startsWith(path)
  );
}
