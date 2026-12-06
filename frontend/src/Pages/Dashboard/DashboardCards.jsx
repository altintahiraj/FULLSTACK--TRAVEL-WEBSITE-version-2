import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BookingModal from '../../Components/BookingModal/BookingModal.jsx';
import { formatDate, nightsBetween } from './dashboardUtils.js';

function StatusPill({ status }) {
  const statusClass = ['confirmed', 'cancelled'].includes(status) ? status : 'pending';

  return (
    <span className={`dashboard-status dashboard-status--${statusClass}`}>
      {statusClass.charAt(0).toUpperCase() + statusClass.slice(1)}
    </span>
  );
}

export function BookingCard({ booking, onCancel }) {
  const nights = nightsBetween(booking.checkIn, booking.checkOut);
  const accentClass = ['confirmed', 'cancelled'].includes(booking.status)
    ? `dashboard-booking-card__accent--${booking.status}`
    : '';

  return (
    <div className="dashboard-booking-card">
      <div className={`dashboard-booking-card__accent ${accentClass}`} />

      <div className="dashboard-booking-card__body">
        <div className="dashboard-booking-card__main">
          <div className="dashboard-booking-card__meta-top">
            <StatusPill status={booking.status} />
            <span className="dashboard-booking-card__id">#{booking.id}</span>
          </div>
          <div className="dashboard-booking-card__title">{booking.destinationTitle}</div>
          <div className="dashboard-booking-card__details">
            {[
              { icon: '📅', text: `${formatDate(booking.checkIn)} → ${formatDate(booking.checkOut)}` },
              { icon: '🌙', text: `${nights} night${nights !== 1 ? 's' : ''}` },
              { icon: '👤', text: `${booking.guests} guest${booking.guests > 1 ? 's' : ''}` },
            ].map(item => (
              <div key={item.text} className="dashboard-booking-card__detail">
                <span>{item.icon}</span> {item.text}
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-booking-card__side">
          {booking.totalPrice && (
            <div className="dashboard-booking-card__total">
              <div className="dashboard-booking-card__total-label">Total</div>
              <div className="dashboard-booking-card__total-value">€{Number(booking.totalPrice).toLocaleString()}</div>
            </div>
          )}
          {booking.status === 'pending' && (
            <button className="dashboard-booking-card__cancel" onClick={() => onCancel(booking.id)}>
              Cancel Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function SavedTripCard({ trip, onRemove }) {
  const navigate = useNavigate();
  const [booking, setBooking] = useState(false);
  const imgUrl = trip.image || null;
  const destId = trip.key?.split(':')?.[1];

  return (
    <div className="dashboard-trip-card">
      <div
        className={`dashboard-trip-card__image ${imgUrl ? 'has-image' : ''}`}
        style={imgUrl ? { '--trip-image': `url(${imgUrl})` } : undefined}
        onClick={() => destId && navigate(`/destinations/view/${destId}`)}
      >
        {!imgUrl && <div className="dashboard-trip-card__placeholder">✈️</div>}
        <div className="dashboard-trip-card__overlay" />
        <button className="dashboard-trip-card__remove" onClick={e => { e.stopPropagation(); onRemove(); }} title="Remove">
          ✕
        </button>
        {trip.priceFrom && <div className="dashboard-trip-card__price">From {trip.priceFrom}</div>}
      </div>
      <div className="dashboard-trip-card__body">
        <div className="dashboard-trip-card__title">{trip.title || trip.name || 'Saved Trip'}</div>
        <div className="dashboard-trip-card__meta">📍 {trip.location || '—'}{trip.nights ? ` · ${trip.nights} nights` : ''}</div>
        <div className="dashboard-trip-card__actions">
          {destId && (
            <button className="dashboard-card__secondary-btn" onClick={() => navigate(`/destinations/view/${destId}`)}>
              View
            </button>
          )}
          <button className="dashboard-card__primary-btn" onClick={() => setBooking(true)}>
            Book Now ✈
          </button>
        </div>
      </div>
      {booking && <BookingModal destination={{ id: destId, title: trip.title || trip.name, priceFrom: trip.priceFrom, nights: trip.nights }} onClose={() => setBooking(false)} />}
    </div>
  );
}

export function EmptyState({ icon, title, subtitle, btnLabel, onBtn }) {
  return (
    <div className="dashboard-empty">
      <div className="dashboard-empty__icon">{icon}</div>
      <div className="dashboard-empty__title">{title}</div>
      <div className="dashboard-empty__subtitle">{subtitle}</div>
      <button className="user-dashboard__empty-btn" onClick={onBtn}>{btnLabel}</button>
    </div>
  );
}
