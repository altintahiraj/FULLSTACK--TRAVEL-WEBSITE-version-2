import axios from 'axios';
import { API_BASE_URL, API_ROOT } from '../config/api';
import { authHeader } from './http.js';

const URL = `${API_ROOT}/destinations`;
export const API_BASE = API_BASE_URL;

export async function get_destinations_service(continent) {
  const params = continent && continent !== 'all' ? { continent } : {};
  return await axios.get(`${URL}/all`, { params });
}

export async function get_published_destinations_service() {
  return await axios.get(`${URL}/published`);
}

export async function get_destination_service(id) {
  return await axios.get(`${URL}/${id}`);
}

export async function create_destination_service(data, image, token) {
  const formdata = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) formdata.append(key, value);
  });
  if (image) formdata.append('image', image);
  return await axios.post(`${URL}/create`, formdata, {
    headers: { 'Content-Type': 'multipart/form-data', ...authHeader(token) },
  });
}

export async function update_destination_service(id, data, image, token) {
  const formdata = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) formdata.append(key, String(value));
  });
  if (image) formdata.append('image', image);
  return await axios.put(`${URL}/${id}`, formdata, {
    headers: { 'Content-Type': 'multipart/form-data', ...authHeader(token) },
  });
}

export async function delete_destination_service(id, token) {
  return await axios.delete(`${URL}/${id}`, { headers: authHeader(token) });
}

export async function get_destination_stats_service(token) {
  return await axios.get(`${URL}/stats`, { headers: authHeader(token) });
}

export function getImageUrl(filename) {
  if (!filename) return null;
  if (filename.startsWith('http')) return filename;
  return `${API_BASE}/api/destinations/uploads/${filename}`;
}

export async function get_all_destinations_service(token) {
  return await axios.get(`${URL}/all`, {
    headers: authHeader(token),
  });
}
