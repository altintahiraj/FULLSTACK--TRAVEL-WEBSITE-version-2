import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BookingModal from '../../Components/BookingModal/BookingModal.jsx';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import './WishlistPage.css';

function WishlistHero({ savedCount }) {
  return (
    <section className="wishlist-hero">
      <div className="wishlist-hero__icon">❤️</div>
      <h1>My Wishlist</h1>
      <p>
        {savedCount > 0
          ? `You have ${savedCount} destination${savedCount > 1 ? 's' : ''} saved. Ready to book?`
          : 'Heart any destination to save it here for later.'}
      </p>
    </section>
  );
}

function EmptyWishlist({ onBrowse }) {
  return (
    <div className="wishlist-empty">
      <div className="wishlist-empty__icon">🗺️</div>
      <h2>No saved trips yet</h2>
      <p>Browse destinations and click the ❤️ to save them here.</p>
      <button className="wishlist-primary-btn" onClick={onBrowse}>
        Browse Destinations ✈
      </button>
    </div>
  );
}

function WishlistCard({ trip, onOpen, onRemove, onView, onBook }) {
  return (
    <article className="wishlist-card" onClick={onOpen}>
      <div
        className="wishlist-card__image"
        style={{
          backgroundImage: trip.image
            ? `url(${trip.image})`
            : 'linear-gradient(135deg,#6366f1,#0ea5e9)',
        }}
      >
        <div className="wishlist-card__image-overlay" />
        <button className="wishlist-card__remove" onClick={onRemove} title="Remove from wishlist">
          ❌
        </button>
        <div className="wishlist-card__title-wrap">
          <div className="wishlist-card__title">{trip.title}</div>
          <div className="wishlist-card__location">{trip.location}</div>
        </div>
      </div>

      <div className="wishlist-card__body">
        <div className="wishlist-card__meta">
          <div>{trip.nights} nights</div>
          <div className="wishlist-card__price">From {trip.priceFrom}</div>
        </div>

        <div className="wishlist-card__actions">
          <button className="wishlist-secondary-btn" onClick={onView}>
            View Details
          </button>
          <button className="wishlist-primary-btn wishlist-primary-btn--compact" onClick={onBook}>
            Book Now ✈
          </button>
        </div>
      </div>
    </article>
  );
}

export default function WishlistPage() {
  const navigate = useNavigate();
  const { saved, remove } = useSavedTrips();
  const [bookingDest, setBookingDest] = useState(null);

  const goToDestinations = () => navigate('/destinations');

  const getDestinationId = (trip) => trip.key?.replace('dest:', '');

  const openTrip = (trip) => {
    if (trip.key?.startsWith('dest:')) {
      navigate(`/destinations/view/${getDestinationId(trip)}`);
    }
  };

  const viewTrip = (event, trip) => {
    event.stopPropagation();
    navigate(`/destinations/view/${getDestinationId(trip)}`);
  };

  const removeTrip = (event, trip) => {
    event.stopPropagation();
    remove(trip.key);
  };

  const bookTrip = (event, trip) => {
    event.stopPropagation();
    setBookingDest({
      id: getDestinationId(trip),
      title: trip.title,
      priceFrom: trip.priceFrom,
      nights: trip.nights,
    });
  };

  return (
    <div className="wishlist-page">
      <WishlistHero savedCount={saved.length} />

      <main className="wishlist-page__content">
        {saved.length === 0 ? (
          <EmptyWishlist onBrowse={goToDestinations} />
        ) : (
          <>
            <div className="wishlist-toolbar">
              <div>
                <strong>{saved.length}</strong> destination{saved.length > 1 ? 's' : ''} saved
              </div>
              <button className="wishlist-add-btn" onClick={goToDestinations}>
                + Add More
              </button>
            </div>

            <div className="wishlist-grid">
              {saved.map((trip) => (
                <WishlistCard
                  key={trip.key}
                  trip={trip}
                  onOpen={() => openTrip(trip)}
                  onRemove={(event) => removeTrip(event, trip)}
                  onView={(event) => viewTrip(event, trip)}
                  onBook={(event) => bookTrip(event, trip)}
                />
              ))}
            </div>
          </>
        )}
      </main>

      {bookingDest && (
        <BookingModal destination={bookingDest} onClose={() => setBookingDest(null)} />
      )}
    </div>
  );
}
