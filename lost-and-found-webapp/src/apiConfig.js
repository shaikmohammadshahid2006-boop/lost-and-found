const RENDER_BACKEND_URL = 'https://lost-and-found-backend-wv8m.onrender.com';
const rawApiUrl = process.env.REACT_APP_API_URL;

export const API_BASE_URL =
  rawApiUrl !== undefined && rawApiUrl.trim() !== ''
    ? rawApiUrl.trim().replace(/\/+$/, '')
    : process.env.NODE_ENV === 'production'
      ? RENDER_BACKEND_URL
      : 'http://localhost:5000';
