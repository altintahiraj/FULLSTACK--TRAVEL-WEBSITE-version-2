import NextHolidayItems from '../Assets/NextHolidayItems';
import RecentHolidaysItems from '../Assets/RecentHolidaysItems';
import LastHolidaysItems from '../Assets/LastHolidaysItems';
import EveryoneHolidaysItems from '../Assets/EveryoneHolidaysItems';

// Images for Next Holiday cards
import MaldivesHoliday from '../Assets/Images/maldives-holiday.jpg';
import DubaiHoliday from '../Assets/Images/holiday-dubai.jpg';
import LondonHoliday from '../Assets/Images/holiday-london.jpg';
import ParisHoliday from '../Assets/Images/holiday-paris.jpg';
import GreeceHoliday from '../Assets/Images/greece-holiday.jpg';
import SpainHoliday from '../Assets/Images/spain-holiday.jpg';
import EgyptHoliday from '../Assets/Images/egypt-holiday.jpg';
import TurkeyHoliday from '../Assets/Images/turkey-holiday.jpg';
import ThailandHoliday from '../Assets/Images/thailand-holiday.jpg';

// Images for Everyone (deal collections)
import AllInclusiveDeal from '../Assets/Images/all-inclusive.jpg';
import BeachDeal from '../Assets/Images/beach-holiday.jpg';
import BoatDeal from '../Assets/Images/boat-cruise.jpg';
import CityDeal from '../Assets/Images/city-breaks-hero-bg.jpg';
import HotelOnlyDeal from '../Assets/Images/hotel-holiday.jpg';
import WinterDeal from '../Assets/Images/winter-holiday.jpg';

const nextHolidayImages = {
  Maldives: MaldivesHoliday,
  Dubai: DubaiHoliday,
  London: LondonHoliday,
  Paris: ParisHoliday,
  Greece: GreeceHoliday,
  Spain: SpainHoliday,
  Egypt: EgyptHoliday,
  Turkey: TurkeyHoliday,
  Thailand: ThailandHoliday,
};

function parseNextHolidayTitle(title) {
  // Example: "Maldives from £499"
  const match = title.match(/^(.+?)\s+from\s+(£\d+)/i);
  if (!match) return { destination: title, priceFrom: null };
  return { destination: match[1].trim(), priceFrom: match[2] };
}

export const HolidayTypes = {
  next: 'next',
  recent: 'recent',
  last: 'last',
  everyone: 'everyone',
};

export function listHolidays(type) {
  switch (type) {
    case HolidayTypes.next:
      return NextHolidayItems.map((it) => {
        const { destination, priceFrom } = parseNextHolidayTitle(it.itemTitle);
        return {
          id: it.id,
          type: HolidayTypes.next,
          title: destination,
          subtitle: 'Limited-time deal',
          nights: '3–7 nights',
          priceFrom: priceFrom || '£199',
          image: nextHolidayImages[destination] || MaldivesHoliday,
          highlights: ['Flights included', 'Hotel + breakfast', 'Free cancellation in 24h'],
          description:
            `Explore ${destination} with a flexible package built for couples, friends, or families. Choose your dates, room, and extras in a few clicks.`,
        };
      });

    case HolidayTypes.recent:
      return RecentHolidaysItems.map((it) => ({
        id: it.id,
        type: HolidayTypes.recent,
        title: it.itemTitle,
        subtitle: it.itemDescription,
        nights: it.itemNights,
        priceFrom: it.itemPrice,
        image: it.itemImage,
        highlights: ['Near the beach', 'Top-rated resort', 'Great value'],
        description:
          `Our most booked ${it.itemTitle} picks recently - popular, convenient, and easy to customize.`,
      }));

    case HolidayTypes.last:
      return LastHolidaysItems.map((it) => ({
        id: it.id,
        type: HolidayTypes.last,
        title: it.itemTitle,
        subtitle: it.itemDescription,
        nights: it.itemNights,
        priceFrom: it.itemPrice,
        image: it.itemImage,
        highlights: ['Hand-picked stay', 'Airport transfer available', 'Support 24/7'],
        description:
          `Last-minute ${it.itemTitle} packages - perfect if you want to travel soon without spending a fortune.`,
      }));

    case HolidayTypes.everyone:
      return EveryoneHolidaysItems.map((it) => ({
        id: it.id,
        type: HolidayTypes.everyone,
        title: it.itemTitle,
        subtitle: it.itemSubTitle,
        nights: it.itemSubTitle.includes('2') ? '2 nights' : '7 nights',
        priceFrom: it.itemPrice,
        image:
          it.id === 1
            ? AllInclusiveDeal
            : it.id === 2
              ? BeachDeal
              : it.id === 3
                ? BoatDeal
                : it.id === 4
                  ? CityDeal
                  : it.id === 5
                    ? HotelOnlyDeal
                    : WinterDeal,
        highlights: ['Family friendly', 'Flexible dates', 'Best-price guarantee'],
        description:
          `Browse curated deals: ${it.itemTitle}. Filter by date, budget, and board type.`,
      }));

    default:
      return [];
  }
}

export function getHoliday(type, id) {
  const items = listHolidays(type);
  return items.find((x) => String(x.id) === String(id)) || null;
}
