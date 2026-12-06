import AmsterdamCityBreaksItems from '../Assets/AmsterdamCityBreaksItems';
import LondonCityBreaksItems from '../Assets/LondonCityBreaksItems';
import ParisCityBreaksItems from '../Assets/ParisCityBreaksItems';

export const CityBreakCities = {
  amsterdam: 'amsterdam',
  london: 'london',
  paris: 'paris',
};

export function listCityBreaks(city) {
  const map = {
    [CityBreakCities.amsterdam]: AmsterdamCityBreaksItems,
    [CityBreakCities.london]: LondonCityBreaksItems,
    [CityBreakCities.paris]: ParisCityBreaksItems,
  };

  return (map[city] || []).map((it) => ({
    id: it.id,
    city,
    title: it.itemTitle,
    location: it.itemSubTitle,
    nights: it.itemNights,
    priceFrom: it.itemPrice,
    image: it.itemImage,
    description:
      `Perfect base to explore ${city}. Walkable areas, transport nearby, and flexible cancellation options.`,
    highlights: ['Central area', 'Top reviews', 'Flexible dates'],
  }));
}

export function getCityBreak(city, id) {
  const items = listCityBreaks(city);
  return items.find((x) => String(x.id) === String(id)) || null;
}
