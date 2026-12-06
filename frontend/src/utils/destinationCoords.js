const CITY_COORDS = {
  amsterdam: [52.3676, 4.9041],
  london: [51.5074, -0.1278],
  paris: [48.8566, 2.3522],
  rome: [41.9028, 12.4964],
  barcelona: [41.3851, 2.1734],
  madrid: [40.4168, -3.7038],
  lisbon: [38.7223, -9.1393],
  berlin: [52.52, 13.405],
  vienna: [48.2082, 16.3738],
  prague: [50.0755, 14.4378],
  budapest: [47.4979, 19.0402],
  athens: [37.9838, 23.7275],
  santorini: [36.3932, 25.4615],
  mykonos: [37.4467, 25.3289],
  greece: [37.9838, 23.7275],
  dubai: [25.2048, 55.2708],
  bali: [-8.3405, 115.092],
  thailand: [13.7563, 100.5018],
  bangkok: [13.7563, 100.5018],
  phuket: [7.8804, 98.3923],
  malaysia: [3.139, 101.6869],
  'kuala lumpur': [3.139, 101.6869],
  maldives: [3.2028, 73.2207],
  japan: [35.6762, 139.6503],
  tokyo: [35.6762, 139.6503],
  singapore: [1.3521, 103.8198],
  egypt: [26.8206, 30.8025],
  cairo: [30.0444, 31.2357],
  luxor: [25.6872, 32.6396],
  'sharm el': [27.9158, 34.33],
  morocco: [31.7917, -7.0926],
  marrakech: [31.6295, -7.9811],
  'new york': [40.7128, -74.006],
  'los angeles': [34.0522, -118.2437],
  cancun: [21.1619, -86.8515],
  mexico: [19.4326, -99.1332],
  brazil: [-15.7801, -47.9292],
  'rio de': [-22.9068, -43.1729],
  australia: [-33.8688, 151.2093],
  sydney: [-33.8688, 151.2093],
  'new zealand': [-36.8485, 174.7633],
};

const CONTINENT_FALLBACKS = {
  europe: [48, 15],
  asia: [25, 100],
  africa: [5, 20],
  'north america': [40, -95],
  'south america': [-15, -55],
  oceania: [-27, 134],
};

function stableJitter(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  return [((hash % 100) / 100 - 0.5) * 3.5, (((hash >> 8) % 100) / 100 - 0.5) * 3.5];
}

export function resolveCoords(destination) {
  const haystack = `${destination.title} ${destination.location}`.toLowerCase();
  const offset = stableJitter(`${destination.id}-${haystack}`);

  for (const [key, coords] of Object.entries(CITY_COORDS)) {
    if (haystack.includes(key)) {
      return [coords[0] + offset[0], coords[1] + offset[1]];
    }
  }

  const continent = (destination.continent || '').toLowerCase();
  const fallback = CONTINENT_FALLBACKS[continent] || [20, 0];
  return [fallback[0] + offset[0], fallback[1] + offset[1]];
}
