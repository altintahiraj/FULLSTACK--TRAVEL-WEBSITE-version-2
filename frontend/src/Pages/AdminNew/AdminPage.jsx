import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Col,
  Container,
  Form,
  Modal,
  Nav,
  Row,
  Table,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth, DEMO_ADMIN_EMAIL } from "../../Context/AuthContext.jsx";
import { HolidayTypes, listHolidays } from "../../data/holidayPackages.js";

import "./AdminPage.css";

const KEY_TRIPS = "travel_admin_trips";
const KEY_SETTINGS = "travel_admin_settings";
const KEY_BOOKINGS = "travel_bookings";
const KEY_USERS = "travel_users";

function safeJSONParse(raw, fallback) {
  try {
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return safeJSONParse(raw, fallback);
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function money(v) {
  const n = Number(v || 0);
  if (!Number.isFinite(n)) return "$0";
  return `$${n.toFixed(0)}`;
}

function badgeForStatus(status) {
  const s = String(status || "pending").toLowerCase();
  if (s === "confirmed") return <Badge bg="success">Confirmed</Badge>;
  if (s === "cancelled") return <Badge bg="secondary">Cancelled</Badge>;
  return (
    <Badge bg="warning" text="dark">
      Pending
    </Badge>
  );
}

function seedTrips() {
  const next = listHolidays(HolidayTypes.next);
  return next.slice(0, 10).map((t) => ({
    id: `trip-${t.id}`,
    title: t.title,
    destination: t.title,
    price: Number(String(t.priceFrom || "").replace(/[^0-9]/g, "")) || 499,
    duration: "7 days",
    image: t.image,
    description:
      "A carefully curated travel package with flights, hotel options and flexible dates. Perfect for your next escape.",
    featured: Boolean(t.featured),
    createdAt: new Date().toISOString(),
  }));
}

export default function AdminPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [active, setActive] = useState("overview");

  const [trips, setTrips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState({
    siteName: "React Travel",
    contactEmail: "support@travel.com",
    phone: "+355 69 000 0000",
    address: "Tirana, Albania",
  });

  const [showTripModal, setShowTripModal] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [tripForm, setTripForm] = useState({
    title: "",
    destination: "",
    price: "",
    duration: "",
    image: "",
    description: "",
    featured: false,
  });

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    const storedTrips = readLS(KEY_TRIPS, null);
    if (!storedTrips || !Array.isArray(storedTrips) || storedTrips.length === 0) {
      const seeded = seedTrips();
      writeLS(KEY_TRIPS, seeded);
      setTrips(seeded);
    } else {
      setTrips(storedTrips);
    }

    const storedBookings = readLS(KEY_BOOKINGS, []);
    setBookings(Array.isArray(storedBookings) ? storedBookings : []);

    const storedUsers = readLS(KEY_USERS, []);
    const baseUsers = Array.isArray(storedUsers) ? storedUsers : [];
    const hasAdmin = baseUsers.some(
      (u) => String(u?.email || "").toLowerCase() === String(DEMO_ADMIN_EMAIL).toLowerCase()
    );
    const withAdmin = hasAdmin
      ? baseUsers
      : [
          {
            id: "admin-001",
            name: "Travel Admin",
            email: DEMO_ADMIN_EMAIL,
            role: "admin",
            createdAt: new Date().toISOString(),
          },
          ...baseUsers,
        ];
    setUsers(withAdmin);
    writeLS(KEY_USERS, withAdmin);

    const storedSettings = readLS(KEY_SETTINGS, null);
    if (storedSettings && typeof storedSettings === "object") {
      setSettings((s) => ({ ...s, ...storedSettings }));
    }
  }, []);

  useEffect(() => {
    if (Array.isArray(trips)) writeLS(KEY_TRIPS, trips);
  }, [trips]);

  useEffect(() => {
    if (Array.isArray(bookings)) writeLS(KEY_BOOKINGS, bookings);
  }, [bookings]);

  useEffect(() => {
    writeLS(KEY_SETTINGS, settings);
  }, [settings]);

  const stats = useMemo(() => {
    const totalTrips = trips.length;
    const totalBookings = bookings.length;
    const totalUsers = users.length;

    const revenue = bookings
      .filter((b) => String(b?.status || "pending").toLowerCase() !== "cancelled")
      .reduce((sum, b) => sum + Number(b?.total || b?.price || 0), 0);

    const pending = bookings.filter(
      (b) => String(b?.status || "pending").toLowerCase() === "pending"
    ).length;

    const avgBooking = totalBookings ? revenue / totalBookings : 0;

    return { totalTrips, totalBookings, totalUsers, revenue, pending, avgBooking };
  }, [trips, bookings, users]);

  const recentTrips = useMemo(() => [...trips].slice(0, 6), [trips]);

  const recentBookings = useMemo(() => {
    const list = Array.isArray(bookings) ? [...bookings] : [];
    list.sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));
    return list.slice(0, 6);
  }, [bookings]);

  const openAddTrip = () => {
    setEditingTrip(null);
    setTripForm({
      title: "",
      destination: "",
      price: "",
      duration: "7 days",
      image: "",
      description: "",
      featured: false,
    });
    setShowTripModal(true);
  };

  const openEditTrip = (t) => {
    setEditingTrip(t);
    setTripForm({
      title: t?.title || "",
      destination: t?.destination || "",
      price: String(t?.price ?? ""),
      duration: t?.duration || "",
      image: t?.image || "",
      description: t?.description || "",
      featured: Boolean(t?.featured),
    });
    setShowTripModal(true);
  };

  const saveTrip = () => {
    const title = String(tripForm.title || "").trim();
    const destination = String(tripForm.destination || "").trim() || title;
    const price = Number(tripForm.price);

    if (!title || !Number.isFinite(price)) {
      alert("Please fill at least: Title and Price");
      return;
    }

    const payload = {
      ...(editingTrip || {}),
      title,
      destination,
      price,
      duration: String(tripForm.duration || "").trim() || "7 days",
      image:
        String(tripForm.image || "").trim() ||
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=60",
      description: String(tripForm.description || "").trim(),
      featured: Boolean(tripForm.featured),
      updatedAt: new Date().toISOString(),
    };

    if (editingTrip?.id) {
      setTrips((prev) => prev.map((x) => (x.id === editingTrip.id ? payload : x)));
    } else {
      setTrips((prev) => [
        {
          ...payload,
          id: `trip-${Math.random().toString(16).slice(2, 10)}`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    setShowTripModal(false);
  };

  const deleteTrip = (id) => {
    if (!confirm("Delete this trip?")) return;
    setTrips((prev) => prev.filter((t) => t.id !== id));
  };

  const openBooking = (b) => {
    setSelectedBooking(b);
    setShowBookingModal(true);
  };

  const updateBookingStatus = (id, status) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status, updatedAt: new Date().toISOString() } : b))
    );
  };

  const saveSettings = (e) => {
    e.preventDefault();
    alert("Settings saved");
  };

  const topTitle =
    active === "overview"
      ? "Overview"
      : active === "trips"
      ? "Trips"
      : active === "bookings"
      ? "Bookings"
      : active === "users"
      ? "Users"
      : active === "analytics"
      ? "Analytics"
      : "Settings";

  return (
    <div className="admin-shell">
      <div style={{ height: "18px" }} />
      <Container fluid="lg">
        <div className="admin-grid">
          <aside className="admin-sidebar">
            <div className="admin-brand">
              Travel<span>Admin</span>
            </div>
            <div className="px-3 pb-2" style={{ color: "rgba(255,255,255,0.75)" }}>
              Signed in as <b>{user?.email || "admin"}</b>
            </div>

            <Nav className="admin-nav" variant="pills" activeKey={active}>
              <Nav.Link eventKey="overview" onClick={() => setActive("overview")} className={active === "overview" ? "active" : ""}>
                <span className="left">📊 Overview</span>
                <span className="admin-pill">{stats.pending} pending</span>
              </Nav.Link>
              <Nav.Link eventKey="trips" onClick={() => setActive("trips")} className={active === "trips" ? "active" : ""}>
                <span className="left">✈️ Trips</span>
                <span className="admin-pill">{stats.totalTrips}</span>
              </Nav.Link>
              <Nav.Link eventKey="bookings" onClick={() => setActive("bookings")} className={active === "bookings" ? "active" : ""}>
                <span className="left">🧾 Bookings</span>
                <span className="admin-pill">{stats.totalBookings}</span>
              </Nav.Link>
              <Nav.Link eventKey="users" onClick={() => setActive("users")} className={active === "users" ? "active" : ""}>
                <span className="left">👥 Users</span>
                <span className="admin-pill">{stats.totalUsers}</span>
              </Nav.Link>
              <Nav.Link eventKey="analytics" onClick={() => setActive("analytics")} className={active === "analytics" ? "active" : ""}>
                <span className="left">📈 Analytics</span>
                <span className="admin-pill">live</span>
              </Nav.Link>
              <Nav.Link eventKey="settings" onClick={() => setActive("settings")} className={active === "settings" ? "active" : ""}>
                <span className="left">⚙️ Settings</span>
                <span className="admin-pill">site</span>
              </Nav.Link>
            </Nav>

            <div className="admin-sidebar-footer">
              <div className="d-grid gap-2">
                <Button variant="light" onClick={() => navigate("/")} style={{ fontWeight: 800 }}>
                  View Site
                </Button>
                <Button
                  variant="outline-light"
                  onClick={() => {
                    signOut();
                    navigate("/", { replace: true });
                  }}
                  style={{ fontWeight: 800 }}
                >
                  Sign Out
                </Button>
              </div>
            </div>
          </aside>

          <main className="admin-content">
            <div className="admin-topbar">
              <div>
                <h1 className="admin-title">{topTitle}</h1>
                <div className="admin-subtitle">Manage trips, bookings and customers from one place.</div>
              </div>
              <div className="admin-actions">
                {active === "trips" && (
                  <Button onClick={openAddTrip} style={{ fontWeight: 800 }}>
                    + Add Trip
                  </Button>
                )}
              </div>
            </div>

            {active === "overview" && (
              <>
                <Row className="g-3 mb-3">
                  <Col md={3}>
                    <Card className="admin-stat-card">
                      <Card.Body>
                        <div className="admin-stat-label">Total Trips</div>
                        <div className="admin-stat-value">{stats.totalTrips}</div>
                        <div className="admin-stat-hint">Published packages</div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="admin-stat-card">
                      <Card.Body>
                        <div className="admin-stat-label">Bookings</div>
                        <div className="admin-stat-value">{stats.totalBookings}</div>
                        <div className="admin-stat-hint">All time</div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="admin-stat-card">
                      <Card.Body>
                        <div className="admin-stat-label">Revenue</div>
                        <div className="admin-stat-value">{money(stats.revenue)}</div>
                        <div className="admin-stat-hint">Confirmed + Pending</div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="admin-stat-card">
                      <Card.Body>
                        <div className="admin-stat-label">Avg Booking</div>
                        <div className="admin-stat-value">{money(stats.avgBooking)}</div>
                        <div className="admin-stat-hint">Average value</div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                <Row className="g-3">
                  <Col lg={7}>
                    <Card className="admin-card">
                      <Card.Header className="admin-card-header">Recent Trips</Card.Header>
                      <Card.Body>
                        <div className="admin-table-wrap">
                          <Table hover responsive className="align-middle mb-0">
                            <thead>
                              <tr>
                                <th>Trip</th>
                                <th>Destination</th>
                                <th>Price</th>
                                <th></th>
                              </tr>
                            </thead>
                            <tbody>
                              {recentTrips.map((t) => (
                                <tr key={t.id}>
                                  <td style={{ fontWeight: 900 }}>{t.title}</td>
                                  <td>{t.destination}</td>
                                  <td style={{ fontWeight: 900 }}>{money(t.price)}</td>
                                  <td className="text-end">
                                    <Button size="sm" variant="outline-dark" style={{ fontWeight: 800 }} onClick={() => openEditTrip(t)}>
                                      Edit
                                    </Button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </Table>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col lg={5}>
                    <Card className="admin-card">
                      <Card.Header className="admin-card-header">Recent Bookings</Card.Header>
                      <Card.Body>
                        <div className="admin-table-wrap">
                          <Table hover responsive className="align-middle mb-0">
                            <thead>
                              <tr>
                                <th>Trip</th>
                                <th>Status</th>
                                <th></th>
                              </tr>
                            </thead>
                            <tbody>
                              {recentBookings.length === 0 ? (
                                <tr>
                                  <td colSpan={3} style={{ color: "rgba(0,0,0,0.6)" }}>
                                    No bookings yet.
                                  </td>
                                </tr>
                              ) : (
                                recentBookings.map((b) => (
                                  <tr key={b.id}>
                                    <td style={{ fontWeight: 900 }}>{b.title || "Trip"}</td>
                                    <td>{badgeForStatus(b.status)}</td>
                                    <td className="text-end">
                                      <Button size="sm" variant="outline-dark" style={{ fontWeight: 800 }} onClick={() => openBooking(b)}>
                                        View
                                      </Button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </Table>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </>
            )}

            {active === "trips" && (
              <Card className="admin-card">
                <Card.Header className="admin-card-header">Trips Management</Card.Header>
                <Card.Body>
                  <div className="admin-table-wrap">
                    <Table hover responsive className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Trip</th>
                          <th>Duration</th>
                          <th>Price</th>
                          <th>Featured</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trips.map((t) => (
                          <tr key={t.id}>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                <img src={t.image} alt={t.title} style={{ width: 54, height: 40, objectFit: "cover", borderRadius: 10 }} />
                                <div>
                                  <div style={{ fontWeight: 900 }}>{t.title}</div>
                                  <div style={{ color: "rgba(0,0,0,0.6)", fontSize: 13 }}>{t.destination}</div>
                                </div>
                              </div>
                            </td>
                            <td>{t.duration}</td>
                            <td style={{ fontWeight: 900 }}>{money(t.price)}</td>
                            <td>{t.featured ? <Badge bg="primary">Yes</Badge> : <Badge bg="secondary">No</Badge>}</td>
                            <td className="text-end">
                              <div className="d-flex gap-2 justify-content-end">
                                <Button size="sm" variant="outline-dark" style={{ fontWeight: 800 }} onClick={() => openEditTrip(t)}>
                                  Edit
                                </Button>
                                <Button size="sm" variant="outline-danger" style={{ fontWeight: 800 }} onClick={() => deleteTrip(t.id)}>
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>
            )}

            {active === "bookings" && (
              <Card className="admin-card">
                <Card.Header className="admin-card-header">Bookings</Card.Header>
                <Card.Body>
                  <div className="admin-table-wrap">
                    <Table hover responsive className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Trip</th>
                          <th>User</th>
                          <th>Date</th>
                          <th>Status</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ color: "rgba(0,0,0,0.6)" }}>
                              No bookings yet.
                            </td>
                          </tr>
                        ) : (
                          bookings.map((b) => (
                            <tr key={b.id}>
                              <td style={{ fontWeight: 900 }}>{b.title || "Trip"}</td>
                              <td>{b.userEmail || "-"}</td>
                              <td>{b.date || "-"}</td>
                              <td>{badgeForStatus(b.status)}</td>
                              <td className="text-end">
                                <div className="d-flex gap-2 justify-content-end">
                                  <Button size="sm" variant="outline-dark" style={{ fontWeight: 800 }} onClick={() => openBooking(b)}>
                                    View
                                  </Button>
                                  <Button size="sm" variant="outline-success" style={{ fontWeight: 800 }} onClick={() => updateBookingStatus(b.id, "confirmed")}>
                                    Confirm
                                  </Button>
                                  <Button size="sm" variant="outline-secondary" style={{ fontWeight: 800 }} onClick={() => updateBookingStatus(b.id, "cancelled")}>
                                    Cancel
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>
            )}

            {active === "users" && (
              <Card className="admin-card">
                <Card.Header className="admin-card-header">Users</Card.Header>
                <Card.Body>
                  <div className="admin-table-wrap">
                    <Table hover responsive className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id || u.email}>
                            <td style={{ fontWeight: 900 }}>{u.name || "User"}</td>
                            <td>{u.email}</td>
                            <td>
                              <Badge bg={u.role === "admin" ? "dark" : "primary"}>{u.role}</Badge>
                            </td>
                            <td style={{ color: "rgba(0,0,0,0.6)" }}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>
            )}

            {active === "analytics" && (
              <Row className="g-3">
                <Col lg={7}>
                  <Card className="admin-card">
                    <Card.Header className="admin-card-header">Performance</Card.Header>
                    <Card.Body>
                      <div className="admin-kpi-grid">
                        <div className="admin-kpi">
                          <div className="k">Conversion</div>
                          <div className="v">{stats.totalBookings ? "3.6%" : "-"}</div>
                          <div className="h">Bookings / Visits</div>
                        </div>
                        <div className="admin-kpi">
                          <div className="k">Pending</div>
                          <div className="v">{stats.pending}</div>
                          <div className="h">Need attention</div>
                        </div>
                        <div className="admin-kpi">
                          <div className="k">Featured Trips</div>
                          <div className="v">{trips.filter((t) => t.featured).length}</div>
                          <div className="h">Highlighted offers</div>
                        </div>
                        <div className="admin-kpi">
                          <div className="k">Customer Base</div>
                          <div className="v">{stats.totalUsers}</div>
                          <div className="h">Total accounts</div>
                        </div>
                      </div>
                      <div style={{ marginTop: 14, color: "rgba(0,0,0,0.6)" }}>
                        Tip: Connect a real backend later to show real charts.
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                <Col lg={5}>
                  <Card className="admin-card">
                    <Card.Header className="admin-card-header">Quick Actions</Card.Header>
                    <Card.Body className="d-grid gap-2">
                      <Button onClick={() => setActive("trips")} style={{ fontWeight: 800 }}>
                        Manage Trips
                      </Button>
                      <Button variant="outline-dark" onClick={() => setActive("bookings")} style={{ fontWeight: 800 }}>
                        Review Bookings
                      </Button>
                      <Button variant="outline-dark" onClick={() => setActive("settings")} style={{ fontWeight: 800 }}>
                        Update Settings
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            )}

            {active === "settings" && (
              <Card className="admin-card">
                <Card.Header className="admin-card-header">Settings</Card.Header>
                <Card.Body>
                  <Form onSubmit={saveSettings}>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Site Name</Form.Label>
                          <Form.Control value={settings.siteName} onChange={(e) => setSettings((s) => ({ ...s, siteName: e.target.value }))} />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Contact Email</Form.Label>
                          <Form.Control type="email" value={settings.contactEmail} onChange={(e) => setSettings((s) => ({ ...s, contactEmail: e.target.value }))} />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Phone</Form.Label>
                          <Form.Control value={settings.phone} onChange={(e) => setSettings((s) => ({ ...s, phone: e.target.value }))} />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Address</Form.Label>
                          <Form.Control value={settings.address} onChange={(e) => setSettings((s) => ({ ...s, address: e.target.value }))} />
                        </Form.Group>
                      </Col>
                      <Col xs={12}>
                        <div className="d-flex justify-content-end gap-2">
                          <Button variant="outline-dark" onClick={() => navigate("/")} style={{ fontWeight: 800 }}>
                            View Site
                          </Button>
                          <Button type="submit" style={{ fontWeight: 800 }}>
                            Save Settings
                          </Button>
                        </div>
                      </Col>
                    </Row>
                  </Form>
                </Card.Body>
              </Card>
            )}

            <Modal show={showTripModal} onHide={() => setShowTripModal(false)} centered>
              <Modal.Header closeButton>
                <Modal.Title style={{ fontWeight: 900 }}>{editingTrip ? "Edit Trip" : "Add Trip"}</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row className="g-3">
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>Title</Form.Label>
                      <Form.Control value={tripForm.title} onChange={(e) => setTripForm((s) => ({ ...s, title: e.target.value }))} placeholder="e.g. Maldives Escape" />
                    </Form.Group>
                  </Col>
                  <Col md={8}>
                    <Form.Group>
                      <Form.Label>Destination</Form.Label>
                      <Form.Control value={tripForm.destination} onChange={(e) => setTripForm((s) => ({ ...s, destination: e.target.value }))} placeholder="e.g. Maldives" />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Price</Form.Label>
                      <Form.Control value={tripForm.price} onChange={(e) => setTripForm((s) => ({ ...s, price: e.target.value }))} placeholder="499" />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Duration</Form.Label>
                      <Form.Control value={tripForm.duration} onChange={(e) => setTripForm((s) => ({ ...s, duration: e.target.value }))} placeholder="7 days" />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Image URL</Form.Label>
                      <Form.Control value={tripForm.image} onChange={(e) => setTripForm((s) => ({ ...s, image: e.target.value }))} placeholder="https://..." />
                    </Form.Group>
                  </Col>
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>Description</Form.Label>
                      <Form.Control as="textarea" rows={3} value={tripForm.description} onChange={(e) => setTripForm((s) => ({ ...s, description: e.target.value }))} placeholder="Short description for the trip" />
                    </Form.Group>
                  </Col>
                  <Col md={12}>
                    <Form.Check type="switch" id="featured" label="Featured Trip" checked={tripForm.featured} onChange={(e) => setTripForm((s) => ({ ...s, featured: e.target.checked }))} />
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="outline-dark" onClick={() => setShowTripModal(false)} style={{ fontWeight: 800 }}>
                  Cancel
                </Button>
                <Button onClick={saveTrip} style={{ fontWeight: 800 }}>
                  Save
                </Button>
              </Modal.Footer>
            </Modal>

            <Modal show={showBookingModal} onHide={() => setShowBookingModal(false)} centered>
              <Modal.Header closeButton>
                <Modal.Title style={{ fontWeight: 900 }}>Booking Details</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                {selectedBooking ? (
                  <div style={{ display: "grid", gap: 10 }}>
                    <div>
                      <div style={{ color: "rgba(0,0,0,0.6)", fontSize: 13 }}>Trip</div>
                      <div style={{ fontWeight: 900 }}>{selectedBooking.title || "Trip"}</div>
                    </div>
                    <div>
                      <div style={{ color: "rgba(0,0,0,0.6)", fontSize: 13 }}>User</div>
                      <div style={{ fontWeight: 800 }}>{selectedBooking.userEmail || "-"}</div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <div>
                        <div style={{ color: "rgba(0,0,0,0.6)", fontSize: 13 }}>Date</div>
                        <div style={{ fontWeight: 800 }}>{selectedBooking.date || "-"}</div>
                      </div>
                      <div>
                        <div style={{ color: "rgba(0,0,0,0.6)", fontSize: 13 }}>Status</div>
                        <div>{badgeForStatus(selectedBooking.status)}</div>
                      </div>
                    </div>
                    <div>
                      <div style={{ color: "rgba(0,0,0,0.6)", fontSize: 13 }}>Total</div>
                      <div style={{ fontWeight: 900 }}>{money(selectedBooking.total || selectedBooking.price)}</div>
                    </div>
                  </div>
                ) : null}
              </Modal.Body>
              <Modal.Footer>
                {selectedBooking ? (
                  <div className="d-flex gap-2 ms-auto">
                    <Button variant="outline-success" style={{ fontWeight: 800 }} onClick={() => updateBookingStatus(selectedBooking.id, "confirmed")}>
                      Confirm
                    </Button>
                    <Button variant="outline-secondary" style={{ fontWeight: 800 }} onClick={() => updateBookingStatus(selectedBooking.id, "cancelled")}>
                      Cancel
                    </Button>
                  </div>
                ) : null}
              </Modal.Footer>
            </Modal>
          </main>
        </div>
      </Container>
      <div style={{ height: "18px" }} />
    </div>
  );
}
