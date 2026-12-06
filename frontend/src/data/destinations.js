import EuropeDestinationsItems from '../Assets/EuropeDestinationsItems';
import AsiaDestinationsItems from '../Assets/AsiaDestinationsItems';
import AfricaDestinationsItems from '../Assets/AfricaDestinationsItems';

export const DestinationContinents = {
  europe: 'europe',
  asia: 'asia',
  africa: 'africa',
};

const destinationCopy = {
  amsterdam: {
    description:
      'Canals, cozy cafés, and postcard streets - Amsterdam is perfect for relaxed days on foot, museum mornings, and sunset strolls by the water.',
    highlights: ['Canal-side stays', 'Walkable city center', 'Museums & nightlife'],
  },
  london: {
    description:
      'A city that mixes royal history with modern culture. Catch a show in the West End, explore world-class museums, and discover vibrant neighborhoods.',
    highlights: ['Iconic landmarks', 'Theatre & food scene', 'Great transport links'],
  },
  paris: {
    description:
      'Timeless art, charming cafés, and elegant boulevards. Paris is made for slow mornings, riverside walks, and unforgettable evenings.',
    highlights: ['Central boutique hotels', 'Museums & galleries', 'Café culture'],
  },
  bali: {
    description:
      'Tropical beaches, lush rice terraces, and laid-back luxury. Bali is ideal for wellness escapes, surf days, and sunset dinners by the sea.',
    highlights: ['Resort comfort', 'Beach & nature', 'Wellness & spas'],
  },
  thailand: {
    description:
      'A vibrant mix of temples, markets, and tropical coastlines. Enjoy bold street food, island adventures, and warm hospitality throughout your stay.',
    highlights: ['Incredible cuisine', 'Island hopping', 'Great value'],
  },
  malaysia: {
    description:
      'From city skylines to rainforest retreats, Malaysia offers variety in every trip - cultural highlights, modern comforts, and memorable flavors.',
    highlights: ['City + nature mix', 'Local cuisine', 'Comfortable stays'],
  },
  egypt: {
    description:
      'Sun-filled resorts with a touch of history. Relax by the Red Sea, discover ancient wonders, and enjoy clear waters perfect for snorkeling.',
    highlights: ['Red Sea escapes', 'History & culture', 'Water activities'],
  },
  morocco: {
    description:
      'Colorful markets, stunning architecture, and desert horizons. Morocco brings rich culture and warm evenings - perfect for a unique getaway.',
    highlights: ['Souks & medinas', 'Design-led stays', 'Desert day trips'],
  },
};

function normalizeLocationKey(location) {
  // Supports: "France, Paris" | "London, UK" | "Asia, Bali" | "Africa, Morocco"
  const parts = String(location || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const candidate = (parts[parts.length - 1] || '').toLowerCase();
  // handle "UK" etc.
  if (candidate === 'uk' && parts.length >= 2) return (parts[0] || '').toLowerCase();
  return candidate;
}

export function listDestinations(continent) {
  const map = {
    [DestinationContinents.europe]: EuropeDestinationsItems,
    [DestinationContinents.asia]: AsiaDestinationsItems,
    [DestinationContinents.africa]: AfricaDestinationsItems,
  };

  return (map[continent] || []).map((it) => {
    const key = normalizeLocationKey(it.itemSubTitle);
    const copy = destinationCopy[key];

    return {
      id: it.id,
      continent,
      title: it.itemTitle,
      location: it.itemSubTitle,
      nights: it.itemNights,
      priceFrom: it.itemPrice,
      image: it.itemImage,
      rating: 4.6,
      description:
        copy?.description ||
        `Stay in ${it.itemSubTitle}. Hand-picked hotels with a great location, comfortable rooms, and easy booking.`,
      highlights: copy?.highlights || ['Great location', 'Free Wi‑Fi', 'Breakfast options'],
    };
  });
}

export function getDestination(continent, id) {
  const items = listDestinations(continent);
  return items.find((x) => String(x.id) === String(id)) || null;
}
