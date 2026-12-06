import axios from 'axios';
import { API_ROOT } from '../config/api';

export async function sendChatMessage(message, history) {
  const res = await axios.post(`${API_ROOT}/ai-planner/chat`, { message, history });
  return res.data.reply;
}

export async function getMoodRecommendations(mood) {
  const res = await axios.post(`${API_ROOT}/ai-planner/mood`, { mood });
  return res.data.reply;
}
