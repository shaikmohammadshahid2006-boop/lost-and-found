const rawApiUrl = process.env.REACT_APP_API_URL;

export const API_BASE_URL =
  rawApiUrl !== undefined
    ? rawApiUrl.trim().replace(/\/+$/, '')
    : process.env.NODE_ENV === 'production'
      ? ''
      : 'http://localhost:5000';
