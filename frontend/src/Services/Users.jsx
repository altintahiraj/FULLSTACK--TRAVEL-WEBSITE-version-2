import axios from 'axios';
import { API_ROOT } from '../config/api';
import { authHeader } from './http.js';

const URL = `${API_ROOT}/users`;

export async function get_all_users_service(token) {
  return await axios.get(`${URL}/all`, {
    headers: authHeader(token),
  });
}

export async function get_users_stats_service(token) {
  return await axios.get(`${URL}/stats`, {
    headers: authHeader(token),
  });
}

export async function delete_user_service(id, token) {
  return await axios.delete(`${URL}/${id}`, {
    headers: authHeader(token),
  });
}
