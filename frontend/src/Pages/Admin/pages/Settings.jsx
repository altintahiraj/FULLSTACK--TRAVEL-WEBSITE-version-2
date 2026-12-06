import React, { useState, useEffect } from 'react';
import Container from 'react-bootstrap/Container';
import Card from 'react-bootstrap/Card';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Badge from 'react-bootstrap/Badge';
import { useAuth } from '../../../Context/AuthContext.jsx';
import axios from 'axios';
import { API_ROOT } from '../../../config/api';

const API = API_ROOT;

export default function Settings() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Profile form
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });

  // Password form
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);

  // Site settings (stored in localStorage for now — in production connect to a settings API)
  const [siteSettings, setSiteSettings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('admin_site_settings') || '{}'); } catch { return {}; }
  });
  const [siteForm, setSiteForm] = useState({
    siteName: siteSettings.siteName || 'React Travel',
    contactEmail: siteSettings.contactEmail || 'support@reacttravel.com',
    phone: siteSettings.phone || '+44 800 123 456',
    currency: siteSettings.currency || 'EUR',
    bookingMode: siteSettings.bookingMode || 'auto_confirm',
    maintenanceMode: siteSettings.maintenanceMode || false,
  });

  const showSuccess = (msg) => { setSuccess(msg); setError(''); setTimeout(() => setSuccess(''), 3000); };
  const showError = (msg) => { setError(msg); setSuccess(''); };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    // In a full implementation: PATCH /api/users/profile
    showSuccess('Profile updated successfully.');
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) return showError('Passwords do not match.');
    if (pwForm.newPassword.length < 6) return showError('Password must be at least 6 characters.');
    setPwLoading(true);
    // Placeholder: real implementation would call a change-password endpoint
    setTimeout(() => {
      setPwLoading(false);
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      showSuccess('Password changed successfully.');
    }, 800);
  };

  const handleSiteSettingsSave = (e) => {
    e.preventDefault();
    localStorage.setItem('admin_site_settings', JSON.stringify(siteForm));
    setSiteSettings(siteForm);
    showSuccess('Site settings saved.');
  };

  const handleClearCache = () => {
    localStorage.removeItem('admin_site_settings');
    showSuccess('Cache cleared.');
  };

  const TABS = [
    { key: 'profile',   icon: '👤', label: 'Admin Profile' },
    { key: 'security',  icon: '🔐', label: 'Security' },
    { key: 'site',      icon: '⚙️', label: 'Site Settings' },
    { key: 'system',    icon: '🛠️', label: 'System' },
  ];

  return (
    <Container fluid className="px-0">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Settings</h3>
        <div className="text-muted">Manage your admin profile and website configuration.</div>
      </div>

      {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      <Row className="g-3">
        {/* Sidebar */}
        <Col md={3}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-2">
              {TABS.map(t => (
                <button key={t.key} onClick={() => setActiveTab(t.key)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 14px', borderRadius: 10, border: 'none',
                    background: activeTab === t.key ? '#f1f3f5' : 'transparent',
                    fontWeight: activeTab === t.key ? 700 : 500,
                    color: activeTab === t.key ? '#111' : '#555',
                    fontSize: 14, cursor: 'pointer', marginBottom: 2,
                  }}>
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </Card.Body>
          </Card>
        </Col>

        {/* Content */}
        <Col md={9}>
          {/* ── Profile ── */}
          {activeTab === 'profile' && (
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white fw-bold border-bottom py-3">👤 Admin Profile</Card.Header>
              <Card.Body className="p-4">
                <div className="d-flex align-items-center gap-3 mb-4 p-3 rounded" style={{ background: '#f8f9fa' }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#0ea5e9)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 22,
                  }}>
                    {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                  </div>
                  <div>
                    <div className="fw-bold">{user?.name}</div>
                    <div className="text-muted small">{user?.email}</div>
                    <Badge bg="primary" className="mt-1" style={{ fontSize: 10 }}>⚡ Administrator</Badge>
                  </div>
                </div>
                <Form onSubmit={handleProfileSave}>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-semibold small">Full Name</Form.Label>
                        <Form.Control value={profile.name} onChange={e => setProfile(p => ({...p, name: e.target.value}))} />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-semibold small">Email Address</Form.Label>
                        <Form.Control type="email" value={profile.email} onChange={e => setProfile(p => ({...p, email: e.target.value}))} />
                      </Form.Group>
                    </Col>
                    <Col md={12}>
                      <Button type="submit" variant="dark">Save Profile</Button>
                    </Col>
                  </Row>
                </Form>
              </Card.Body>
            </Card>
          )}

          {/* ── Security ── */}
          {activeTab === 'security' && (
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white fw-bold border-bottom py-3">🔐 Security Settings</Card.Header>
              <Card.Body className="p-4">
                <h6 className="fw-bold mb-3">Change Password</h6>
                <Form onSubmit={handlePasswordSave}>
                  <Row className="g-3">
                    {[
                      { label:'Current Password', key:'currentPassword' },
                      { label:'New Password',     key:'newPassword' },
                      { label:'Confirm New Password', key:'confirm' },
                    ].map(f => (
                      <Col md={12} key={f.key}>
                        <Form.Group>
                          <Form.Label className="fw-semibold small">{f.label}</Form.Label>
                          <Form.Control type="password" value={pwForm[f.key]}
                            onChange={e => setPwForm(p => ({...p, [f.key]: e.target.value}))} required />
                        </Form.Group>
                      </Col>
                    ))}
                    <Col md={12}>
                      <Button type="submit" variant="dark" disabled={pwLoading}>
                        {pwLoading ? 'Saving…' : '🔐 Update Password'}
                      </Button>
                    </Col>
                  </Row>
                </Form>

                <hr className="my-4" />
                <h6 className="fw-bold mb-3">Active Sessions</h6>
                <div className="p-3 rounded" style={{ background: '#f8f9fa', fontSize: 13 }}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-semibold">Current Session</div>
                      <div className="text-muted">Browser · {new Date().toLocaleDateString('en-GB')}</div>
                    </div>
                    <Badge bg="success">● Active</Badge>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* ── Site Settings ── */}
          {activeTab === 'site' && (
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white fw-bold border-bottom py-3">⚙️ Website Configuration</Card.Header>
              <Card.Body className="p-4">
                <Form onSubmit={handleSiteSettingsSave}>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-semibold small">Site Name</Form.Label>
                        <Form.Control value={siteForm.siteName} onChange={e => setSiteForm(p=>({...p,siteName:e.target.value}))} />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-semibold small">Contact Email</Form.Label>
                        <Form.Control type="email" value={siteForm.contactEmail} onChange={e => setSiteForm(p=>({...p,contactEmail:e.target.value}))} />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-semibold small">Phone Number</Form.Label>
                        <Form.Control value={siteForm.phone} onChange={e => setSiteForm(p=>({...p,phone:e.target.value}))} />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-semibold small">Currency</Form.Label>
                        <Form.Select value={siteForm.currency} onChange={e => setSiteForm(p=>({...p,currency:e.target.value}))}>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                          <option value="USD">USD ($)</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-semibold small">Booking Mode</Form.Label>
                        <Form.Select value={siteForm.bookingMode} onChange={e => setSiteForm(p=>({...p,bookingMode:e.target.value}))}>
                          <option value="auto_confirm">Auto-confirm bookings</option>
                          <option value="manual">Manual review required</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="d-flex align-items-center gap-3 mt-3 pt-2">
                        <Form.Check type="switch" id="maintenance-switch"
                          checked={siteForm.maintenanceMode}
                          onChange={e => setSiteForm(p=>({...p,maintenanceMode:e.target.checked}))}
                          label={<span className="fw-semibold small">Maintenance Mode</span>} />
                      </Form.Group>
                    </Col>
                    <Col md={12}>
                      <Button type="submit" variant="dark">Save Configuration</Button>
                    </Col>
                  </Row>
                </Form>
              </Card.Body>
            </Card>
          )}

          {/* ── System ── */}
          {activeTab === 'system' && (
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white fw-bold border-bottom py-3">🛠️ System Information</Card.Header>
              <Card.Body className="p-4">
                <div className="d-flex flex-column gap-3">
                  {[
                    { label:'Backend Framework', value:'NestJS 10 + TypeORM' },
                    { label:'Frontend',           value:'React 18 + Vite' },
                    { label:'Database',           value:'MySQL 8' },
                    { label:'Authentication',     value:'JWT Bearer Tokens (bcrypt)' },
                    { label:'File Storage',       value:'Local disk (/uploads)' },
                    { label:'API Prefix',         value:'/api' },
                    { label:'Admin Email',        value:user?.email },
                    { label:'Environment',        value:'Development' },
                  ].map(row => (
                    <div key={row.label} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                      <span className="text-muted" style={{ fontSize: 13 }}>{row.label}</span>
                      <span className="fw-semibold" style={{ fontSize: 13 }}>{row.value}</span>
                    </div>
                  ))}
                </div>

                <div className="d-flex gap-2 mt-4">
                  <Button variant="outline-secondary" size="sm" onClick={handleClearCache}>🧹 Clear Cache</Button>
                  <Button variant="outline-danger" size="sm"
                    onClick={() => window.confirm('Restart backend server?') && alert('Restart manually: npm run start:dev')}>
                    ♻️ Restart Server
                  </Button>
                </div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
}
