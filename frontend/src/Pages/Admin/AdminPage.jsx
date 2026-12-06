import { useEffect, useMemo, useState } from "react";
import { Button, Card, Col, Container, Form, Modal, Nav, Row } from "react-bootstrap";
import { useAuth } from "../../Context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { HolidayTypes, listHolidays } from "../../data/holidayPackages.js";
import { DestinationContinents, listDestinations } from "../../data/destinations.js";
import "./AdminPage.css";

const TRIPS_KEY = "travel_admin_trips";
const DESTS_KEY = "travel_admin_destinations";
const BOOKINGS_KEY = "travel_app_bookings";
const USERS_KEY = "react_travel_users";
const SETTINGS_KEY = "travel_admin_settings";

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function seedTrips() {
  const all = [
    ...listHolidays(HolidayTypes.next),
    ...listHolidays(HolidayTypes.recent),
    ...listHolidays(HolidayTypes.last),
    ...listHolidays(HolidayTypes.everyone),
  ];
  // Normalize for admin
  return all.map((t) => ({
    id: t.id,
    title: t.title,
    subtitle: t.subtitle,
    nights: t.nights,
    priceFrom: t.priceFrom,
    image: t.image,
    description: t.description,
    tags: t.type,
  }));
}

function seedDestinations() {
  const all = [
    ...listDestinations(DestinationContinents.europe),
    ...listDestinations(DestinationContinents.asia),
    ...listDestinations(DestinationContinents.africa),
  ];
  return all.map((d) => ({
    id: d.id,
    title: d.title,
    location: d.location,
    continent: d.continent,
    priceFrom: d.priceFrom,
    image: d.image,
    description: d.description,
    highlights: d.highlights || [],
  }));
}

export default function AdminPage() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState("overview");

  const [trips, setTrips] = useState(() => {
    const stored = safeRead(TRIPS_KEY, null);
    if (Array.isArray(stored) && stored.length) return stored;
    const seeded = seedTrips();
    safeWrite(TRIPS_KEY, seeded);
    return seeded;
  });

  const [destinations, setDestinations] = useState(() => {
    const stored = safeRead(DESTS_KEY, null);
    if (Array.isArray(stored) && stored.length) return stored;
    const seeded = seedDestinations();
    safeWrite(DESTS_KEY, seeded);
    return seeded;
  });

  const [bookings, setBookings] = useState(() => safeRead(BOOKINGS_KEY, []));
  const [users, setUsers] = useState(() => safeRead(USERS_KEY, []));

  const [settings, setSettings] = useState(() =>
    safeRead(SETTINGS_KEY, {
      brandName: "React Travel",
      supportEmail: "support@reacttravel.com",
      currency: "GBP",
    })
  );

  useEffect(() => safeWrite(TRIPS_KEY, trips), [trips]);
  useEffect(() => safeWrite(DESTS_KEY, destinations), [destinations]);
  useEffect(() => safeWrite(SETTINGS_KEY, settings), [settings]);

  useEffect(() => {
    // Live-refresh from localStorage (bookings/users may change)
    const id = setInterval(() => {
      setBookings(safeRead(BOOKINGS_KEY, []));
      setUsers(safeRead(USERS_KEY, []));
    }, 900);
    return () => clearInterval(id);
  }, []);

  const stats = useMemo(() => {
    const totalTrips = trips.length;
    const totalDestinations = destinations.length;
    const totalBookings = bookings.length;
    const totalUsers = users.length;
    const avgGuests = totalBookings
      ? Math.round(
          (bookings.reduce((s, b) => s + Number(b?.guests || 0), 0) / totalBookings) * 10
        ) / 10
      : 0;

    return { totalTrips, totalDestinations, totalBookings, totalUsers, avgGuests };
  }, [trips, destinations, bookings, users]);

  const recentTrips = useMemo(() => trips.slice(0, 5), [trips]);
  const recentBookings = useMemo(() => bookings.slice(0, 6), [bookings]);

  // Modals (Add/Edit)
  const [showTripModal, setShowTripModal] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [tripForm, setTripForm] = useState({
    title: "",
    subtitle: "",
    nights: "3–7 nights",
    priceFrom: "£199",
    image: "",
    description: "",
    tags: "custom",
  });

  const openAddTrip = () => {
    setEditingTrip(null);
    setTripForm({
      title: "",
      subtitle: "",
      nights: "3–7 nights",
      priceFrom: "£199",
      image: "",
      description: "",
      tags: "custom",
    });
    setShowTripModal(true);
  };

  const openEditTrip = (t) => {
    setEditingTrip(t);
    setTripForm({
      title: t.title || "",
      subtitle: t.subtitle || "",
      nights: t.nights || "",
      priceFrom: t.priceFrom || "",
      image: t.image || "",
      description: t.description || "",
      tags: t.tags || "custom",
    });
    setShowTripModal(true);
  };

  const saveTrip = () => {
    if (!tripForm.title.trim()) return;
    if (editingTrip) {
      setTrips((prev) => prev.map((x) => (x.id === editingTrip.id ? { ...x, ...tripForm } : x)));
    } else {
      const id = Date.now();
      setTrips((prev) => [{ id, ...tripForm }, ...prev]);
    }
    setShowTripModal(false);
  };

  const deleteTrip = (id) => {
    if (!confirm("Delete this trip?")) return;
    setTrips((prev) => prev.filter((x) => x.id !== id));
  };

  const [showDestModal, setShowDestModal] = useState(false);
  const [editingDest, setEditingDest] = useState(null);
  const [destForm, setDestForm] = useState({
    title: "",
    location: "",
    continent: "europe",
    priceFrom: "£299",
    image: "",
    description: "",
    highlights: "",
  });

  const openAddDest = () => {
    setEditingDest(null);
    setDestForm({
      title: "",
      location: "",
      continent: "europe",
      priceFrom: "£299",
      image: "",
      description: "",
      highlights: "",
    });
    setShowDestModal(true);
  };

  const openEditDest = (d) => {
    setEditingDest(d);
    setDestForm({
      title: d.title || "",
      location: d.location || "",
      continent: d.continent || "europe",
      priceFrom: d.priceFrom || "",
      image: d.image || "",
      description: d.description || "",
      highlights: Array.isArray(d.highlights) ? d.highlights.join(", ") : "",
    });
    setShowDestModal(true);
  };

  const saveDest = () => {
    if (!destForm.title.trim()) return;
    const payload = {
      title: destForm.title,
      location: destForm.location,
      continent: destForm.continent,
      priceFrom: destForm.priceFrom,
      image: destForm.image,
      description: destForm.description,
      highlights: String(destForm.highlights || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (editingDest) {
      setDestinations((prev) => prev.map((x) => (x.id === editingDest.id ? { ...x, ...payload } : x)));
    } else {
      const id = Date.now();
      setDestinations((prev) => [{ id, ...payload }, ...prev]);
    }
    setShowDestModal(false);
  };

  const deleteDest = (id) => {
    if (!confirm("Delete this destination?")) return;
    setDestinations((prev) => prev.filter((x) => x.id !== id));
  };

  const renderOverview = () => (
    <>
      <Row className="g-3">
        <Col md={6} lg={3}>
          <Card className="admin-stat-card">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="admin-stat-icon">🧳</div>
                <div>
                  <div className="text-uppercase" style={{ opacity: 0.6, fontWeight: 800, fontSize: 12 }}>
                    Total Trips
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 900 }}>{stats.totalTrips}</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="admin-stat-card">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="admin-stat-icon">📍</div>
                <div>
                  <div className="text-uppercase" style={{ opacity: 0.6, fontWeight: 800, fontSize: 12 }}>
                    Destinations
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 900 }}>{stats.totalDestinations}</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="admin-stat-card">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="admin-stat-icon">🧾</div>
                <div>
                  <div className="text-uppercase" style={{ opacity: 0.6, fontWeight: 800, fontSize: 12 }}>
                    Bookings
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 900 }}>{stats.totalBookings}</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="admin-stat-card">
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className="admin-stat-icon">👥</div>
                <div>
                  <div className="text-uppercase" style={{ opacity: 0.6, fontWeight: 800, fontSize: 12 }}>
                    Users
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 900 }}>{stats.totalUsers}</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-3 mt-1">
        <Col lg={7}>
          <Card className="admin-section-card">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div>
                  <h4 style={{ margin: 0, fontWeight: 900 }}>Recent Trips</h4>
                  <div className="admin-item-meta">Quickly edit or review your top packages</div>
                </div>
                <Button variant="outline-dark" onClick={() => setActive("trips")}>
                  Manage Trips
                </Button>
              </div>

              {recentTrips.map((t) => (
                <div key={t.id} className="admin-item">
                  <img className="admin-thumb" src={t.image} alt={t.title} />
                  <div style={{ flex: 1 }}>
                    <p className="admin-item-title">{t.title}</p>
                    <div className="admin-item-meta">
                      {t.subtitle} • {t.nights}
                    </div>
                  </div>
                  <div className="admin-money">{t.priceFrom}</div>
                  <div className="d-flex gap-2">
                    <Button size="sm" variant="outline-dark" onClick={() => openEditTrip(t)}>
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="admin-section-card">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div>
                  <h4 style={{ margin: 0, fontWeight: 900 }}>Recent Bookings</h4>
                  <div className="admin-item-meta">New requests from customers</div>
                </div>
                <Button variant="outline-dark" onClick={() => setActive("bookings")}>
                  View All
                </Button>
              </div>

              {recentBookings.length === 0 ? (
                <div style={{ padding: "2rem", textAlign: "center", color: "rgba(0,0,0,0.55)" }}>
                  No bookings yet.
                </div>
              ) : (
                recentBookings.map((b) => (
                  <div key={b.id} className="admin-item">
                    <div style={{ flex: 1 }}>
                      <p className="admin-item-title">{b.title}</p>
                      <div className="admin-item-meta">
                        {b.userEmail || "guest"} • {b.startDate} → {b.endDate} • {b.guests} guests
                      </div>
                    </div>
                    <Button size="sm" variant="outline-dark" onClick={() => alert(JSON.stringify(b, null, 2))}>
                      View
                    </Button>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderTrips = () => (
    <Card className="admin-section-card">
      <Card.Body>
        <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
          <div>
            <h4 style={{ margin: 0, fontWeight: 900 }}>Trips</h4>
            <div className="admin-item-meta">Add, edit, or remove packages shown in the site</div>
          </div>
          {/* Add Trip button is shown in the topbar actions (avoid duplicate buttons). */}
        </div>

        <Row className="g-3">
          {trips.map((t) => (
            <Col md={6} lg={4} key={t.id}>
              <Card style={{ borderRadius: 18, overflow: "hidden", border: "1px solid rgba(0,0,0,0.06)" }}>
                <div style={{ height: 170, overflow: "hidden" }}>
                  <img
                    src={t.image}
                    alt={t.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
                <Card.Body>
                  <div style={{ fontWeight: 900, fontSize: 18 }}>{t.title}</div>
                  <div className="admin-item-meta">{t.subtitle}</div>
                  <div className="d-flex align-items-center justify-content-between mt-2">
                    <div style={{ fontWeight: 900, color: "var(--admin-accent)" }}>{t.priceFrom}</div>
                    <div className="admin-item-meta">{t.nights}</div>
                  </div>
                  <div className="d-flex gap-2 mt-3">
                    <Button size="sm" variant="outline-dark" onClick={() => openEditTrip(t)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="outline-danger" onClick={() => deleteTrip(t.id)}>
                      Delete
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );

  const renderDestinations = () => (
    <Card className="admin-section-card">
      <Card.Body>
        <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
          <div>
            <h4 style={{ margin: 0, fontWeight: 900 }}>Destinations</h4>
            <div className="admin-item-meta">Manage destination cards & copy used across the site</div>
          </div>
        </div>

        <Row className="g-3">
          {destinations.map((d) => (
            <Col md={6} lg={4} key={d.id}>
              <Card style={{ borderRadius: 18, overflow: "hidden", border: "1px solid rgba(0,0,0,0.06)" }}>
                <div style={{ height: 170, overflow: "hidden" }}>
                  <img
                    src={d.image}
                    alt={d.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
                <Card.Body>
                  <div style={{ fontWeight: 900, fontSize: 18 }}>{d.title}</div>
                  <div className="admin-item-meta">{d.location}</div>
                  <div className="d-flex align-items-center justify-content-between mt-2">
                    <div style={{ fontWeight: 900, color: "var(--admin-accent)" }}>{d.priceFrom}</div>
                    <div className="admin-item-meta">{d.continent}</div>
                  </div>
                  <div className="d-flex gap-2 mt-3">
                    <Button size="sm" variant="outline-dark" onClick={() => openEditDest(d)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="outline-danger" onClick={() => deleteDest(d.id)}>
                      Delete
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );

  const renderBookings = () => (
    <Card className="admin-section-card">
      <Card.Body>
        <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
          <div>
            <h4 style={{ margin: 0, fontWeight: 900 }}>Bookings</h4>
            <div className="admin-item-meta">All booking submissions (stored in localStorage)</div>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "rgba(0,0,0,0.55)" }}>No bookings yet.</div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {bookings.map((b) => (
              <div key={b.id} className="admin-item">
                <div style={{ flex: 1 }}>
                  <p className="admin-item-title">{b.title}</p>
                  <div className="admin-item-meta">
                    {b.userEmail || "guest"} • {b.startDate} → {b.endDate} • {b.guests} guests
                  </div>
                </div>
                <Button size="sm" variant="outline-dark" onClick={() => alert(JSON.stringify(b, null, 2))}>
                  View
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card.Body>
    </Card>
  );

  const renderUsers = () => (
    <Card className="admin-section-card">
      <Card.Body>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h4 style={{ margin: 0, fontWeight: 900 }}>Users</h4>
            <div className="admin-item-meta">Users created via the modal login/register flow</div>
          </div>
        </div>

        {users.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "rgba(0,0,0,0.55)" }}>No users yet.</div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {users.map((u) => (
              <div key={u.id} className="admin-item">
                <div style={{ flex: 1 }}>
                  <p className="admin-item-title">{u.name || "User"}</p>
                  <div className="admin-item-meta">
                    {u.email} • {u.role} • {new Date(u.createdAt || Date.now()).toLocaleDateString()}
                  </div>
                </div>
                <span className="admin-pill">{u.role}</span>
              </div>
            ))}
          </div>
        )}
      </Card.Body>
    </Card>
  );

  const renderAnalytics = () => (
    <Card className="admin-section-card">
      <Card.Body>
        <h4 style={{ margin: 0, fontWeight: 900 }}>Analytics</h4>
        <div className="admin-item-meta" style={{ marginBottom: 14 }}>
          A simple overview (frontend demo)
        </div>

        <Row className="g-3">
          <Col md={6}>
            <Card style={{ borderRadius: 18, border: 0, boxShadow: "0 10px 28px rgba(0,0,0,0.08)" }}>
              <Card.Body>
                <div className="admin-item-meta">Average guests per booking</div>
                <div style={{ fontSize: 40, fontWeight: 900 }}>{stats.avgGuests}</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card style={{ borderRadius: 18, border: 0, boxShadow: "0 10px 28px rgba(0,0,0,0.08)" }}>
              <Card.Body>
                <div className="admin-item-meta">Conversion rate (demo)</div>
                <div style={{ fontSize: 40, fontWeight: 900 }}>26.4%</div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const renderSettings = () => (
    <Card className="admin-section-card">
      <Card.Body>
        <h4 style={{ margin: 0, fontWeight: 900 }}>Settings</h4>
        <div className="admin-item-meta" style={{ marginBottom: 14 }}>
          Basic admin configuration stored locally
        </div>

        <Row className="g-3">
          <Col md={6}>
            <Form.Group>
              <Form.Label style={{ fontWeight: 800 }}>Brand Name</Form.Label>
              <Form.Control
                value={settings.brandName}
                onChange={(e) => setSettings((p) => ({ ...p, brandName: e.target.value }))}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label style={{ fontWeight: 800 }}>Support Email</Form.Label>
              <Form.Control
                value={settings.supportEmail}
                onChange={(e) => setSettings((p) => ({ ...p, supportEmail: e.target.value }))}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label style={{ fontWeight: 800 }}>Currency</Form.Label>
              <Form.Select
                value={settings.currency}
                onChange={(e) => setSettings((p) => ({ ...p, currency: e.target.value }))}
              >
                <option value="GBP">GBP</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const content =
    active === "overview"
      ? renderOverview()
      : active === "trips"
      ? renderTrips()
      : active === "destinations"
      ? renderDestinations()
      : active === "bookings"
      ? renderBookings()
      : active === "users"
      ? renderUsers()
      : active === "analytics"
      ? renderAnalytics()
      : renderSettings();

  const navItem = (key, label, icon, pill) => (
    <Nav.Link key={key} active={active === key} onClick={() => setActive(key)}>
      <span className="left">
        <span aria-hidden>{icon}</span>
        <span>{label}</span>
      </span>
      {pill ? <span className="admin-pill">{pill}</span> : null}
    </Nav.Link>
  );

  return (
    <div className="admin-shell">
      <div style={{ height: 22 }} />
      <Container fluid="lg">
        <div className="admin-grid">
          <aside className="admin-sidebar">
            <div className="admin-brand">
              React <span>Travel</span> Admin
            </div>
            <Nav className="admin-nav" variant="pills">
              {navItem("overview", "Overview", "📊")}
              {navItem("trips", "Trips", "🧳", stats.totalTrips)}
              {navItem("destinations", "Destinations", "📍", stats.totalDestinations)}
              {navItem("bookings", "Bookings", "🧾", stats.totalBookings)}
              {navItem("users", "Users", "👥", stats.totalUsers)}
              {navItem("analytics", "Analytics", "📈")}
              {navItem("settings", "Settings", "⚙️")}
            </Nav>
            <div className="admin-sidebar-footer">
              <div className="d-grid gap-2">
                <Button
                  variant="light"
                  className="w-100"
                  onClick={() => {
                    navigate("/");
                  }}
                >
                  View Site
                </Button>
                <Button variant="outline-light" className="w-100" onClick={signOut}>
                  Sign Out
                </Button>
              </div>
            </div>
          </aside>

          <main className="admin-content">
            <div className="admin-topbar">
              <div>
                <h1 className="admin-title">{active.charAt(0).toUpperCase() + active.slice(1)}</h1>
                <div className="admin-subtitle">Manage content and monitor activity</div>
              </div>
              <div className="admin-actions">
                {active === "trips" ? (
                  <Button variant="dark" onClick={openAddTrip}>
                    + Add Trip
                  </Button>
                ) : null}
                {active === "destinations" ? (
                  <Button variant="dark" onClick={openAddDest}>
                    + Add Destination
                  </Button>
                ) : null}
              </div>
            </div>

            {content}
          </main>
        </div>
      </Container>

      {/* Trip Modal */}
      <Modal show={showTripModal} onHide={() => setShowTripModal(false)} centered size="lg" className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editingTrip ? "Edit Trip" : "Add New Trip"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col md={12}>
              <Form.Group>
                <Form.Label>Title *</Form.Label>
                <Form.Control value={tripForm.title} onChange={(e) => setTripForm((p) => ({ ...p, title: e.target.value }))} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Subtitle</Form.Label>
                <Form.Control value={tripForm.subtitle} onChange={(e) => setTripForm((p) => ({ ...p, subtitle: e.target.value }))} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Nights</Form.Label>
                <Form.Control value={tripForm.nights} onChange={(e) => setTripForm((p) => ({ ...p, nights: e.target.value }))} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Price From</Form.Label>
                <Form.Control value={tripForm.priceFrom} onChange={(e) => setTripForm((p) => ({ ...p, priceFrom: e.target.value }))} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Tag</Form.Label>
                <Form.Control value={tripForm.tags} onChange={(e) => setTripForm((p) => ({ ...p, tags: e.target.value }))} />
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group>
                <Form.Label>Main Image URL</Form.Label>
                <Form.Control
                  value={tripForm.image}
                  onChange={(e) => setTripForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://..."
                />
                <Form.Text muted>
                  Leave empty to keep existing seeded image.
                </Form.Text>
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={tripForm.description}
                  onChange={(e) => setTripForm((p) => ({ ...p, description: e.target.value }))}
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-dark" onClick={() => setShowTripModal(false)}>
            Cancel
          </Button>
          <Button variant="dark" onClick={saveTrip}>
            {editingTrip ? "Save Changes" : "Add Trip"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Destination Modal */}
      <Modal show={showDestModal} onHide={() => setShowDestModal(false)} centered size="lg" className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editingDest ? "Edit Destination" : "Add New Destination"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col md={12}>
              <Form.Group>
                <Form.Label>Title *</Form.Label>
                <Form.Control value={destForm.title} onChange={(e) => setDestForm((p) => ({ ...p, title: e.target.value }))} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Location</Form.Label>
                <Form.Control value={destForm.location} onChange={(e) => setDestForm((p) => ({ ...p, location: e.target.value }))} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Continent</Form.Label>
                <Form.Select value={destForm.continent} onChange={(e) => setDestForm((p) => ({ ...p, continent: e.target.value }))}>
                  <option value="europe">Europe</option>
                  <option value="asia">Asia</option>
                  <option value="africa">Africa</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Price From</Form.Label>
                <Form.Control value={destForm.priceFrom} onChange={(e) => setDestForm((p) => ({ ...p, priceFrom: e.target.value }))} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Main Image URL</Form.Label>
                <Form.Control
                  value={destForm.image}
                  onChange={(e) => setDestForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://..."
                />
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={destForm.description}
                  onChange={(e) => setDestForm((p) => ({ ...p, description: e.target.value }))}
                />
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group>
                <Form.Label>Highlights (comma separated)</Form.Label>
                <Form.Control
                  value={destForm.highlights}
                  onChange={(e) => setDestForm((p) => ({ ...p, highlights: e.target.value }))}
                  placeholder="Beach, City center, Museum passes"
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-dark" onClick={() => setShowDestModal(false)}>
            Cancel
          </Button>
          <Button variant="dark" onClick={saveDest}>
            {editingDest ? "Save Changes" : "Add Destination"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
