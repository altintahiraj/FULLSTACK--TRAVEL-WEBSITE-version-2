import BookingIcons from './BookingIcons.jsx';
import { parsePrice } from './bookingUtils.js';

export default function DestinationSidebar({ dest, nights, guests, totalAmt }) {
  const img = dest?.image || dest?.imageUrl || null;
  const priceNum = parsePrice(dest?.priceFrom);

  return (
    <div className="bm-sidebar">
      <div className="bm-sidebar-img" style={img ? { '--bm-sidebar-image': `url(${img})` } : undefined}>
        <div className="bm-sidebar-img-overlay" />
        <div className="bm-sidebar-img-content">
          <div className="bm-sidebar-badge">
            <BookingIcons.Plane /> Your Trip
          </div>
          <h4 className="bm-sidebar-title">{dest?.title || 'Holiday Package'}</h4>
          <div className="bm-sidebar-loc"><BookingIcons.Map /> {dest?.location || 'Worldwide'}</div>
        </div>
      </div>

      <div className="bm-sidebar-body">
        <div className="bm-sidebar-meta">
          {dest?.nights && (
            <div className="bm-sidebar-meta-item">
              <BookingIcons.Moon />
              <span>{dest.nights} nights package</span>
            </div>
          )}
          {dest?.rating && (
            <div className="bm-sidebar-meta-item">
              <BookingIcons.Star />
              <span>{dest.rating} rating</span>
            </div>
          )}
        </div>

        <div className="bm-sidebar-pricing">
          <div className="bm-sidebar-pricing-row">
            <span>Base price / person</span>
            <span>{dest?.priceFrom || '—'}</span>
          </div>
          {guests > 0 && priceNum > 0 && (
            <div className="bm-sidebar-pricing-row">
              <span><BookingIcons.User /> {guests} guest{guests > 1 ? 's' : ''}</span>
              <span>×{guests}</span>
            </div>
          )}
          {nights > 0 && (
            <div className="bm-sidebar-pricing-row">
              <span><BookingIcons.Moon /> {nights} night{nights > 1 ? 's' : ''}</span>
              <span>—</span>
            </div>
          )}
          <div className="bm-sidebar-pricing-total">
            <span>Total</span>
            <span className="bm-sidebar-price">
              {totalAmt > 0 ? `£${totalAmt.toLocaleString('en-GB')}` : dest?.priceFrom || '—'}
            </span>
          </div>
        </div>

        <div className="bm-sidebar-includes">
          <div className="bm-sidebar-includes-title">What's included</div>
          {['Return flights', 'Hotel accommodation', 'Airport transfers', 'All taxes & fees'].map(item => (
            <div key={item} className="bm-sidebar-include-row">
              <BookingIcons.Check /> {item}
            </div>
          ))}
        </div>

        <div className="bm-sidebar-trust">
          <span>🔒 Secure booking</span>
          <span>✈ ATOL Protected</span>
        </div>
      </div>
    </div>
  );
}
