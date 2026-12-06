import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext.jsx';
import { useBookingContext } from '../../Context/Booking.jsx';
import { API_BASE_URL } from '../../config/api';
import BookingIcons from './BookingIcons.jsx';
import DestinationSidebar from './DestinationSidebar.jsx';
import PaymentForm from './PaymentForm.jsx';
import StepBar from './StepBar.jsx';
import { fmtDate, nightsBetween, parsePrice } from './bookingUtils.js';
import './BookingModal.css';

export default function BookingModal({
  show,
  onHide,
  title,
  priceFrom,
  packageId,
  destination,
  onClose,
}) {
  const { isLoggedIn } = useAuth();
  const { createBooking } = useBookingContext();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ checkIn: '', checkOut: '', guests: 2 });
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(null);

  const dest = destination || { title, priceFrom, id: packageId };
  const isOpen = destination != null ? true : Boolean(show);
  const resTitle = dest?.title || 'Holiday Package';
  const resPrice = dest?.priceFrom || '';
  const resId = Number(dest?.id || packageId || 0);
  const today = new Date().toISOString().split('T')[0];
  const nights = nightsBetween(form.checkIn, form.checkOut);
  const priceNum = parsePrice(resPrice);
  const totalAmt = priceNum > 0 ? priceNum * Math.max(1, Number(form.guests)) : 0;

  const handleClose = useCallback(() => {
    setStep(0);
    setError('');
    setSuccess(null);
    setForm({ checkIn: '', checkOut: '', guests: 2 });
    onClose?.();
    onHide?.();
  }, [onClose, onHide]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = '0px';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handler = e => {
      if (e.key === 'Escape') handleClose();
    };

    if (isOpen) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleClose, isOpen]);

  const goReview = e => {
    e.preventDefault();
    setError('');

    if (!form.checkIn || !form.checkOut) {
      setError('Please select your check-in and check-out dates.');
      return;
    }

    if (nights < 1) {
      setError('Check-out date must be after check-in date.');
      return;
    }

    if (!isLoggedIn) {
      handleClose();
      navigate('/account');
      return;
    }

    setStep(1);
  };

  const handleCardSubmit = async () => {
    setPaying(true);
    setError('');

    try {
      await createBooking({
        destinationTitle: resTitle,
        destinationId: resId || 1,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guests: Number(form.guests),
        totalPrice: totalAmt,
      });
      setSuccess({ total: totalAmt, title: resTitle });
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Booking failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  if (!isOpen) return null;

  const destWithImg = {
    ...dest,
    image: dest?.image
      ? (dest.image.startsWith('http') ? dest.image : `${API_BASE_URL}/api/destinations/uploads/${dest.image}`)
      : null,
  };

  const content = (
    <div className="bm-overlay" onClick={handleClose} role="dialog" aria-modal="true">
      <div className="bm-container" onClick={e => e.stopPropagation()}>
        <DestinationSidebar
          dest={destWithImg}
          nights={nights}
          guests={Number(form.guests)}
          totalAmt={totalAmt}
        />

        <div className="bm-panel">
          <div className="bm-panel-header">
            <div>
              <div className="bm-panel-eyebrow">
                {step === 2 ? '🔒 Secure Checkout' : step === 1 ? '📋 Review & Confirm' : '✈ Book This Trip'}
              </div>
              <h2 className="bm-panel-title">{resTitle}</h2>
            </div>
            <button className="bm-close-btn" onClick={handleClose} aria-label="Close">
              <BookingIcons.Close />
            </button>
          </div>

          {!success && <StepBar step={step} />}

          <div className="bm-panel-body">
            {success && (
              <div className="bm-success">
                <div className="bm-success-icon">✅</div>
                <h3 className="bm-success-title">Booking Confirmed!</h3>
                <p className="bm-success-sub">
                  Your trip to <strong>{success.title}</strong> is confirmed.
                </p>
                {success.total > 0 && (
                  <div className="bm-success-amount">
                    <span>Total charged</span>
                    <strong>£{success.total.toLocaleString('en-GB')}</strong>
                  </div>
                )}
                <p className="bm-success-note">
                  A confirmation email will arrive shortly. Manage your booking from your dashboard.
                </p>
                <div className="bm-success-actions">
                  <button className="bm-btn-primary" onClick={() => { handleClose(); navigate('/dashboard'); }}>
                    My Dashboard →
                  </button>
                  <button className="bm-btn-ghost" onClick={handleClose}>Close</button>
                </div>
              </div>
            )}

            {!success && step === 0 && (
              <form onSubmit={goReview} noValidate>
                {error && <div className="bm-error-box">⚠️ {error}</div>}

                {!isLoggedIn && (
                  <div className="bm-signin-prompt">
                    <div className="bm-signin-prompt-text">
                      <strong>Sign in required</strong>
                      <span>Create an account or sign in to complete your booking</span>
                    </div>
                    <button type="button" className="bm-btn-accent" onClick={() => { handleClose(); navigate('/account'); }}>
                      Sign In
                    </button>
                  </div>
                )}

                <div className="bm-date-row">
                  <div className="bm-form-group">
                    <label className="bm-label">Check-in Date</label>
                    <input
                      type="date"
                      className="bm-input-field"
                      min={today}
                      value={form.checkIn}
                      required
                      onChange={e => setForm(p => ({
                        ...p,
                        checkIn: e.target.value,
                        checkOut: p.checkOut < e.target.value ? '' : p.checkOut,
                      }))}
                    />
                  </div>
                  <div className="bm-form-group">
                    <label className="bm-label">Check-out Date</label>
                    <input
                      type="date"
                      className="bm-input-field"
                      min={form.checkIn || today}
                      value={form.checkOut}
                      required
                      onChange={e => setForm(p => ({ ...p, checkOut: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="bm-form-group">
                  <label className="bm-label">
                    <BookingIcons.User /> Number of Guests
                  </label>
                  <select
                    className="bm-input-field"
                    value={form.guests}
                    onChange={e => setForm(p => ({ ...p, guests: Number(e.target.value) }))}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                      <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>

                {nights > 0 && (
                  <div className="bm-trip-summary">
                    <div className="bm-trip-summary-row">
                      <span>📅 {fmtDate(form.checkIn)} → {fmtDate(form.checkOut)}</span>
                      <span className="bm-trip-nights">{nights} night{nights > 1 ? 's' : ''}</span>
                    </div>
                    {totalAmt > 0 && (
                      <div className="bm-trip-summary-row bm-trip-total">
                        <span>Estimated total</span>
                        <span>£{totalAmt.toLocaleString('en-GB')}</span>
                      </div>
                    )}
                  </div>
                )}

                <button type="submit" className="bm-btn-primary bm-btn-full">
                  Continue to Review <BookingIcons.Arrow />
                </button>

                <p className="bm-form-hint">Free cancellation up to 48 hours before travel</p>
              </form>
            )}

            {!success && step === 1 && (
              <div>
                {error && <div className="bm-error-box">⚠️ {error}</div>}

                <div className="bm-review-card">
                  <div className="bm-review-title">📋 Booking Summary</div>
                  {[
                    ['Destination', resTitle],
                    ['Check-in', fmtDate(form.checkIn)],
                    ['Check-out', fmtDate(form.checkOut)],
                    ['Duration', `${nights} night${nights > 1 ? 's' : ''}`],
                    ['Guests', `${form.guests} guest${form.guests > 1 ? 's' : ''}`],
                  ].map(([k, v]) => (
                    <div key={k} className="bm-review-row">
                      <span className="bm-review-key">{k}</span>
                      <span className="bm-review-val">{v}</span>
                    </div>
                  ))}
                  <div className="bm-review-total-row">
                    <span>Total</span>
                    <span className="bm-review-total-price">
                      {totalAmt > 0 ? `£${totalAmt.toLocaleString('en-GB')}` : resPrice}
                    </span>
                  </div>
                </div>

                <div className="bm-includes">
                  <div className="bm-includes-title">✅ What's included in your package</div>
                  {[
                    'Return flights from major UK airports',
                    'Hand-picked hotel accommodation',
                    'Return airport transfers',
                    'All taxes and airport fees',
                    'Free cancellation up to 48 hours before travel',
                    '24/7 customer support',
                  ].map(item => (
                    <div key={item} className="bm-includes-row">
                      <BookingIcons.Check /> {item}
                    </div>
                  ))}
                </div>

                <div className="bm-review-actions">
                  <button className="bm-btn-ghost" onClick={() => setStep(0)}>← Edit Details</button>
                  <button className="bm-btn-primary" onClick={() => setStep(2)}>
                    <BookingIcons.Card /> Proceed to Payment
                  </button>
                </div>
              </div>
            )}

            {!success && step === 2 && (
              <div>
                <div className="bm-pay-header">
                  <div>
                    <div className="bm-pay-label">Amount due today</div>
                    <div className="bm-pay-amount">
                      {totalAmt > 0 ? `£${totalAmt.toLocaleString('en-GB')}` : resPrice || '—'}
                    </div>
                    <div className="bm-pay-sub">
                      {form.guests} guest{form.guests > 1 ? 's' : ''} · {nights} night{nights > 1 ? 's' : ''} · {resTitle}
                    </div>
                  </div>
                  <div className="bm-pay-lock-badge"><BookingIcons.Lock /> Secure</div>
                </div>

                <PaymentForm
                  onSubmit={handleCardSubmit}
                  loading={paying}
                  serverError={error}
                  amount={totalAmt || priceNum}
                />

                <button className="bm-back-link" onClick={() => { setStep(1); setError(''); }}>
                  ← Back to review
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
