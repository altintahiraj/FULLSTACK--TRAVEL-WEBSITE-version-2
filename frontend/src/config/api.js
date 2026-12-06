/** Set VITE_API_URL to the API origin (no trailing /api). */
export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
export const API_ROOT = `${API_BASE_URL}/api`;
