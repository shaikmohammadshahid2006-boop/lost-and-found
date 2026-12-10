import { API_BASE_URL } from '../apiConfig';

export async function authFetchJson(path, getAuthHeaders, options = {}) {
  const authHeaders = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error((data && (data.error || data.message)) || `Request failed (${response.status})`);
  }

  return data;
}
