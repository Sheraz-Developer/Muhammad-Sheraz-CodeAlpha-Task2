import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 120000,
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function waitForBackend(maxAttempts = 90, intervalMs = 2000) {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const { data } = await api.get('/health', { timeout: 5000 });
      if (data?.status === 'healthy' && data?.total_faqs_indexed > 0) {
        return { ready: true, data };
      }
    } catch {
      // Backend still starting — keep polling
    }
    await sleep(intervalMs);
  }
  return { ready: false, data: null };
}

export async function apiGet(path, config) {
  return api.get(path, config);
}

export async function apiPost(path, body, config) {
  return api.post(path, body, config);
}

export function getErrorMessage(error) {
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. The server may still be loading — please try again.';
  }
  if (!error.response) {
    return 'Cannot reach the server. Make sure the backend is running on port 8000.';
  }
  const detail = error.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join(', ');
  return 'Something went wrong. Please try again.';
}

export default api;
