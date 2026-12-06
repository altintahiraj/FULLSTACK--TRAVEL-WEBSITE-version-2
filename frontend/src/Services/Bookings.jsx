import axios from 'axios';
import { API_ROOT } from '../config/api';
import { authHeader } from './http.js';

const URL = `${API_ROOT}/bookings`;

export async function create_booking_service(data, token) {
  return await axios.post(`${URL}/create`, data, {
    headers: authHeader(token),
  });
}

export async function get_my_bookings_service(token) {
  return await axios.get(`${URL}/my`, {
    headers: authHeader(token),
  });
}

export async function get_all_bookings_service(token) {
  return await axios.get(`${URL}/all`, {
    headers: authHeader(token),
  });
}

export async function get_bookings_stats_service(token) {
  return await axios.get(`${URL}/stats`, {
    headers: authHeader(token),
  });
}

export async function update_booking_status_service(id, status, token) {
  return await axios.patch(`${URL}/${id}/status`, { status }, {
    headers: authHeader(token),
  });
}

export async function delete_booking_service(id, token) {
  return await axios.delete(`${URL}/${id}`, {
    headers: authHeader(token),
  });
}

export async function create_payment_intent_service(data, token) {
  return await axios.post(`${URL}/create-payment-intent`, data, {
    headers: authHeader(token),
  });
}

export async function confirm_payment_service(paymentIntentId, token) {
  return await axios.post(`${URL}/confirm-payment`, { paymentIntentId }, {
    headers: authHeader(token),
  });
}
