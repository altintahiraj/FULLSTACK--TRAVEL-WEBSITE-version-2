const WEATHER_PROFILES = {
  europe: {
    scores: [3, 4, 5, 7, 8, 9, 10, 10, 8, 6, 4, 3],
    tempLow: [2, 3, 6, 10, 14, 17, 19, 19, 16, 11, 6, 3],
    tempHigh: [7, 8, 12, 16, 21, 25, 28, 27, 23, 17, 11, 8],
    best: ['June', 'July', 'August', 'September'],
  },
  asia: {
    scores: [7, 8, 7, 6, 5, 4, 4, 4, 6, 8, 9, 8],
    tempLow: [18, 20, 23, 26, 28, 28, 27, 27, 26, 24, 21, 18],
    tempHigh: [28, 30, 33, 35, 36, 34, 32, 32, 32, 31, 30, 28],
    best: ['November', 'December', 'January', 'February'],
  },
  africa: {
    scores: [7, 7, 6, 5, 5, 5, 6, 7, 7, 8, 8, 8],
    tempLow: [18, 19, 20, 18, 15, 12, 11, 12, 14, 16, 17, 18],
    tempHigh: [28, 29, 27, 24, 21, 18, 17, 19, 22, 25, 26, 28],
    best: ['October', 'November', 'December', 'January'],
  },
  'north america': {
    scores: [4, 4, 6, 7, 8, 9, 10, 9, 8, 7, 5, 4],
    tempLow: [0, 1, 5, 10, 15, 19, 22, 21, 17, 11, 5, 1],
    tempHigh: [6, 8, 13, 18, 23, 27, 30, 29, 25, 18, 11, 7],
    best: ['June', 'July', 'August'],
  },
  'south america': {
    scores: [8, 8, 7, 7, 6, 5, 5, 6, 7, 8, 8, 8],
    tempLow: [20, 20, 19, 17, 14, 12, 11, 12, 14, 16, 18, 19],
    tempHigh: [30, 29, 28, 25, 22, 19, 18, 20, 23, 26, 28, 30],
    best: ['March', 'April', 'September', 'October'],
  },
  oceania: {
    scores: [8, 8, 7, 7, 7, 6, 6, 7, 7, 8, 8, 8],
    tempLow: [18, 18, 16, 13, 10, 8, 7, 8, 10, 13, 15, 17],
    tempHigh: [26, 26, 24, 21, 18, 15, 14, 16, 19, 22, 23, 25],
    best: ['October', 'November', 'April', 'May'],
  },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getWeatherProfile(continent) {
  const key = (continent || '').toLowerCase();
  return WEATHER_PROFILES[key] || WEATHER_PROFILES.europe;
}

export { MONTHS };
