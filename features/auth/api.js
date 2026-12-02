import api from '../../lib/apiClient';

export async function login({ email, password }) {
  const { data } = await api.post('/api/auth/login', { email, password });
  return data;
}

export async function register({ name, email, password }) {
  const { data } = await api.post('/api/auth/register', { name, email, password });
  return data;
}

export async function fetchMe() {
  const { data } = await api.get('/api/auth/me');
  return data.user;
}

export async function logoutRequest() {
  try {
    await api.post('/api/auth/logout');
  } catch {
    // Logging out is best-effort; the JWT is stateless.
  }
}
