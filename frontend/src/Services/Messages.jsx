import axios from 'axios';
import { API_ROOT } from '../config/api';
import { authHeader } from './http.js';

const URL = `${API_ROOT}/messages`;

export async function send_message_service(data) {
  return await axios.post(`${URL}/send`, data);
}

export async function get_all_messages_service(token) {
  return await axios.get(`${URL}/all`, { headers: authHeader(token) });
}

export async function get_messages_stats_service(token) {
  return await axios.get(`${URL}/stats`, { headers: authHeader(token) });
}

export async function update_message_status_service(id, status, token) {
  return await axios.patch(`${URL}/${id}/status`, { status }, { headers: authHeader(token) });
}

export async function delete_message_service(id, token) {
  return await axios.delete(`${URL}/${id}`, { headers: authHeader(token) });
}
