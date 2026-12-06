// LocalStorage-backed store so the Admin Panel can be fully functional
// even when there is no backend connected.
// This version is defensive: if localStorage is blocked/unavailable, it falls back to in-memory storage.

const KEYS = {
  BOOKINGS: 'travel_app_bookings',
  MESSAGES: 'travel_app_messages',
  USERS: 'travel_app_users',
  DESTINATIONS: 'travel_app_destinations',
  SETTINGS: 'travel_app_settings',
};

// Seed data from the public website so the Admin Panel can manage real-looking content.
// This keeps the demo useful even without a backend.
import { DestinationContinents, listDestinations } from '../data/destinations.js';

const memoryStore = new Map();

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    // blocked (privacy mode / disabled)
  }
  return null;
}

function safeParse(raw, fallback) {
  // localStorage.getItem() returns null when the key does not exist.
  // JSON.parse(null) => null (no throw), which would break callers that expect arrays/objects.
  if (raw === null || raw === undefined) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function read(key, fallback) {
  const storage = getStorage();
  if (storage) return safeParse(storage.getItem(key), fallback);
  return safeParse(memoryStore.get(key), fallback);
}

function write(key, value) {
  const storage = getStorage();
  const raw = JSON.stringify(value);
  if (storage) storage.setItem(key, raw);
  else memoryStore.set(key, raw);
}

// ---- Bookings ----
export function getBookings() {
  return read(KEYS.BOOKINGS, []);
}

export function upsertBooking(nextBooking) {
  const list = getBookings();
  const idx = list.findIndex((b) => b.id === nextBooking.id);
  const next =
    idx >= 0
      ? [...list.slice(0, idx), nextBooking, ...list.slice(idx + 1)]
      : [nextBooking, ...list];
  write(KEYS.BOOKINGS, next);
  return next;
}

export function updateBookingStatus(id, status) {
  const list = getBookings();
  const next = list.map((b) => (b.id === id ? { ...b, status } : b));
  write(KEYS.BOOKINGS, next);
  return next;
}

export function deleteBooking(id) {
  const list = getBookings();
  const next = list.filter((b) => b.id !== id);
  write(KEYS.BOOKINGS, next);
  return next;
}

// ---- Messages ----
export function getMessages() {
  return read(KEYS.MESSAGES, []);
}

export function addMessage({ name, email, message }) {
  const item = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    name,
    email,
    message,
    status: 'new',
  };
  const list = getMessages();
  const next = [item, ...list];
  write(KEYS.MESSAGES, next);
  return next;
}

export function updateMessageStatus(id, status) {
  const list = getMessages();
  const next = list.map((m) => (m.id === id ? { ...m, status } : m));
  write(KEYS.MESSAGES, next);
  return next;
}

export function deleteMessage(id) {
  const list = getMessages();
  const next = list.filter((m) => m.id !== id);
  write(KEYS.MESSAGES, next);
  return next;
}

// ---- Users ----
export function getUsers() {
  const list = read(KEYS.USERS, []);

  // Ensure there is at least one admin user in demo mode.
  const hasAdmin = list.some((u) => u.role === 'admin');
  if (!hasAdmin) {
    const seeded = [
      {
        id: Date.now() - 99999,
        createdAt: new Date().toISOString(),
        name: 'Admin',
        email: 'admin@reacttravel.com',
        role: 'admin',
        status: 'active',
      },
      ...list,
    ];
    write(KEYS.USERS, seeded);
    return seeded;
  }
  return list;
}

export function addUser({ name, email, role = 'user' }) {
  const list = getUsers();
  if (list.some((u) => u.email?.toLowerCase() === String(email).toLowerCase())) return list;

  const next = [
    {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      name,
      email,
      role: role === 'admin' ? 'admin' : 'user',
      status: 'active',
    },
    ...list,
  ];
  write(KEYS.USERS, next);
  return next;
}

export function updateUser(id, patch) {
  const list = getUsers();
  const next = list.map((u) => (u.id === id ? { ...u, ...patch } : u));
  write(KEYS.USERS, next);
  return next;
}

export function deleteUser(id) {
  const list = getUsers();
  const next = list.filter((u) => u.id !== id);
  write(KEYS.USERS, next);
  return next;
}

// ---- Destinations ----
function seedDestinations() {
  const all = [
    ...listDestinations(DestinationContinents.europe),
    ...listDestinations(DestinationContinents.asia),
    ...listDestinations(DestinationContinents.africa),
  ].map((d) => ({
    ...d,
    status: 'published',
    featured: false,
    updatedAt: new Date().toISOString(),
  }));

  write(KEYS.DESTINATIONS, all);
  return all;
}

export function getDestinations() {
  const list = read(KEYS.DESTINATIONS, []);
  if (!Array.isArray(list) || list.length === 0) return seedDestinations();
  return list;
}

export function addDestination(payload) {
  const list = getDestinations();
  const item = {
    id: Date.now(),
    continent: payload.continent,
    title: payload.title,
    location: payload.location,
    nights: Number(payload.nights) || 0,
    priceFrom: String(payload.priceFrom || ''),
    image: payload.image,
    rating: Number(payload.rating) || 4.6,
    description: payload.description,
    highlights: Array.isArray(payload.highlights)
      ? payload.highlights
      : String(payload.highlights || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    status: payload.status === 'draft' ? 'draft' : 'published',
    featured: Boolean(payload.featured),
    updatedAt: new Date().toISOString(),
  };

  const next = [item, ...list];
  write(KEYS.DESTINATIONS, next);
  return next;
}

export function updateDestination(id, patch) {
  const list = getDestinations();
  const next = list.map((d) =>
    d.id === id
      ? {
          ...d,
          ...patch,
          nights: patch.nights !== undefined ? Number(patch.nights) || 0 : d.nights,
          rating: patch.rating !== undefined ? Number(patch.rating) || 4.6 : d.rating,
          highlights:
            patch.highlights !== undefined
              ? Array.isArray(patch.highlights)
                ? patch.highlights
                : String(patch.highlights || '')
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
              : d.highlights,
          updatedAt: new Date().toISOString(),
        }
      : d
  );
  write(KEYS.DESTINATIONS, next);
  return next;
}

export function deleteDestination(id) {
  const list = getDestinations();
  const next = list.filter((d) => d.id !== id);
  write(KEYS.DESTINATIONS, next);
  return next;
}

export function resetDestinationsToSeed() {
  return seedDestinations();
}

// ---- Settings ----
export function getSettings() {
  return read(KEYS.SETTINGS, {
    brandName: 'Travelly',
    supportEmail: 'support@example.com',
    currencySymbol: '€',
  });
}

export function saveSettings(patch) {
  const current = getSettings();
  const next = { ...current, ...patch };
  write(KEYS.SETTINGS, next);
  return next;
}
