import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext.jsx';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import { useBookingContext } from '../../Context/Booking.jsx';
import { BookingCard, EmptyState, SavedTripCard } from './DashboardCards.jsx';
import { formatDate, getAvatarColor } from './dashboardUtils.js';
import './UserDashboard.css';

export default function UserDashboard() {
  const { user, token, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('bookings');
  const savedApi = useSavedTrips();
  const savedTrips = savedApi?.saved || [];
  const { myBookings, getMyBookings, deleteBooking, loading } = useBookingContext();

  const [profileEdit, setProfileEdit] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    if (token) getMyBookings().catch(() => {});
  }, [getMyBookings, token]);

  useEffect(() => {
    setProfileForm({ name: user?.name || '', email: user?.email || '' });
  }, [user]);

  const handleCancel = async id => {
    if (!window.confirm('Cancel this booking?')) return;

    try {
      await deleteBooking(id);
    } catch {
      alert('Failed to cancel.');
    }
  };

  const handleProfileSave = e => {
    e.preventDefault();
    setProfileMsg('Profile updated successfully!');
    setProfileEdit(false);
    setTimeout(() => setProfileMsg(''), 3000);
  };

  const avatarColor = getAvatarColor(user?.name || user?.email || '');
  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();
  const memberSince = user?.createdAt ? formatDate(user.createdAt) : 'N/A';
  const confirmedCount = myBookings.filter(b => b.status === 'confirmed').length;

  const tabs = [
    { key: 'bookings', icon: '✈️', label: 'My Bookings', count: myBookings.length },
    { key: 'saved', icon: '❤️', label: 'Saved Trips', count: savedTrips.length },
    { key: 'profile', icon: '👤', label: 'Profile', count: null },
  ];

  return (
    <div className="user-dashboard">
      <div className="user-dashboard__hero">
        <div className="user-dashboard__container">
          <div className="user-dashboard__summary">
            <div className="user-dashboard__identity">
              <div className="user-dashboard__avatar" style={{ '--avatar-color': avatarColor }}>{initial}</div>
              <div>
                <div className="user-dashboard__welcome">Welcome back 👋</div>
                <div className="user-dashboard__name">{user?.name || 'Traveller'}</div>
                <div className="user-dashboard__email">{user?.email}</div>
              </div>
            </div>

            <div className="user-dashboard__stats">
              {[
                { value: myBookings.length, label: 'Total Bookings' },
                { value: confirmedCount, label: 'Confirmed' },
                { value: savedTrips.length, label: 'Saved Trips' },
              ].map(stat => (
                <div key={stat.label} className="user-dashboard__stat">
                  <div className="user-dashboard__stat-value">{stat.value}</div>
                  <div className="user-dashboard__stat-label">{stat.label}</div>
                </div>
              ))}
            </div>

            <button className="user-dashboard__signout" onClick={() => { signOut(); navigate('/'); }}>
              🚪 Sign Out
            </button>
          </div>

          <div className="user-dashboard__tabs">
            {tabs.map(item => (
              <button
                key={item.key}
                className={`user-dashboard__tab ${tab === item.key ? 'is-active' : ''}`}
                onClick={() => setTab(item.key)}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
                {item.count !== null && (
                  <span className="user-dashboard__tab-count">{item.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="user-dashboard__content">
        {tab === 'bookings' && (
          <div>
            {loading ? (
              <div className="user-dashboard__loading">
                <div className="user-dashboard__spinner" />
                <p className="user-dashboard__loading-text">Loading bookings…</p>
              </div>
            ) : myBookings.length === 0 ? (
              <EmptyState
                icon="✈️"
                title="No bookings yet"
                subtitle="Explore our destinations and make your first booking!"
                btnLabel="Browse Destinations"
                onBtn={() => navigate('/destinations')}
              />
            ) : (
              <div className="user-dashboard__booking-list">
                {myBookings.map(booking => (
                  <BookingCard key={booking.id} booking={booking} onCancel={handleCancel} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'saved' && (
          <div>
            {savedTrips.length === 0 ? (
              <EmptyState
                icon="❤️"
                title="No saved trips yet"
                subtitle="Heart your favourite destinations to save them here."
                btnLabel="Explore Destinations"
                onBtn={() => navigate('/destinations')}
              />
            ) : (
              <div className="user-dashboard__saved-grid">
                {savedTrips.map((trip, index) => (
                  <SavedTripCard key={index} trip={trip} onRemove={() => savedApi.remove(trip.key)} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div className="user-dashboard__profile-grid">
            <div className={`user-dashboard__panel ${profileEdit ? 'user-dashboard__panel--wide' : ''}`}>
              <div className="user-dashboard__panel-header">
                <h6 className="user-dashboard__panel-title">👤 Personal Information</h6>
                <button
                  className={`user-dashboard__edit-btn ${profileEdit ? 'is-cancel' : ''}`}
                  onClick={() => setProfileEdit(value => !value)}
                >
                  {profileEdit ? 'Cancel' : '✏️ Edit'}
                </button>
              </div>

              {profileMsg && (
                <div className="user-dashboard__success">
                  ✅ {profileMsg}
                </div>
              )}

              {profileEdit ? (
                <form onSubmit={handleProfileSave}>
                  <div className="user-dashboard__form-stack">
                    {[
                      { label: 'Full Name', key: 'name', type: 'text' },
                      { label: 'Email Address', key: 'email', type: 'email' },
                    ].map(field => (
                      <div key={field.key}>
                        <label className="user-dashboard__field-label">{field.label}</label>
                        <input
                          type={field.type}
                          value={profileForm[field.key]}
                          onChange={e => setProfileForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                          className="user-dashboard__input"
                        />
                      </div>
                    ))}
                    <button type="submit" className="user-dashboard__save-btn">
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="user-dashboard__detail-list">
                  {[
                    { label: 'Full Name', value: user?.name },
                    { label: 'Email Address', value: user?.email },
                    { label: 'Account Type', value: user?.role === 'admin' ? '⚡ Administrator' : '👤 Member' },
                    { label: 'Member Since', value: memberSince },
                  ].map(row => (
                    <div key={row.label} className="user-dashboard__detail-row">
                      <div className="user-dashboard__detail-label">{row.label}</div>
                      <div className="user-dashboard__detail-value">{row.value || '—'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!profileEdit && (
              <div className="user-dashboard__panel">
                <h6 className="user-dashboard__panel-title user-dashboard__panel-title--spaced">🔐 Security</h6>
                <div className="user-dashboard__security-list">
                  {[
                    { icon: '🔑', label: 'Password', value: 'Last changed: never', action: 'Change' },
                    { icon: '📱', label: 'Two-Factor Auth', value: 'Not enabled', action: 'Enable' },
                    { icon: '📧', label: 'Email verified', value: user?.email, action: '' },
                  ].map(row => (
                    <div key={row.label} className="user-dashboard__security-row">
                      <div>
                        <div className="user-dashboard__security-label">{row.icon} {row.label}</div>
                        <div className="user-dashboard__security-value">{row.value}</div>
                      </div>
                      {row.action && (
                        <button className="user-dashboard__small-action">{row.action}</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!profileEdit && (
              <div className="user-dashboard__panel">
                <h6 className="user-dashboard__panel-title user-dashboard__panel-title--spaced">🌍 Travel Preferences</h6>
                <div className="user-dashboard__preference-list">
                  {['Beach Holidays', 'City Breaks', 'Adventure', 'Luxury', 'All Inclusive', 'Family Friendly'].map(pref => (
                    <span key={pref} className="user-dashboard__preference">{pref}</span>
                  ))}
                </div>
              </div>
            )}

            {!profileEdit && (
              <div className="user-dashboard__panel">
                <h6 className="user-dashboard__panel-title user-dashboard__panel-title--spaced">⚡ Quick Actions</h6>
                <div className="user-dashboard__quick-actions">
                  {[
                    { icon: '✈️', label: 'Browse Destinations', action: () => navigate('/destinations') },
                    { icon: '🏙️', label: 'Explore City Breaks', action: () => navigate('/city-breaks') },
                    { icon: '🌴', label: 'View Holidays', action: () => navigate('/holidays') },
                    { icon: '📩', label: 'Contact Support', action: () => navigate('/contact') },
                  ].map(item => (
                    <button key={item.label} className="user-dashboard__quick-action" onClick={item.action}>
                      <span className="user-dashboard__quick-action-icon">{item.icon}</span>
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
