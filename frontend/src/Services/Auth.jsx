import axios from 'axios';
import { API_ROOT } from '../config/api';

const API = `${API_ROOT}/auth`;

export async function login_service(email, password) {
  return await axios.post(`${API}/login`, { email, password });
}

export async function register_service(name, email, password) {
  return await axios.post(`${API}/register`, { name, email, password });
}

export async function verify_email_service(email, code) {
  return await axios.post(`${API}/verify-email`, { email, code });
}

export async function resend_verification_service(email) {
  return await axios.post(`${API}/resend-verification`, { email });
}

export async function forgot_password_service(email) {
  return await axios.post(`${API}/forgot-password`, { email });
}

export async function reset_password_service(email, code, password) {
  return await axios.post(`${API}/reset-password`, { email, code, password });
}

export async function get_profile_service(token) {
  return await axios.get(`${API}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
