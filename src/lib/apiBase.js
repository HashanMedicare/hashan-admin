const DEFAULT_API_BASE = 'https://www.hashanprojects.in';

export function apiUrl(path) {
  const base = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE).trim().replace(/\/$/, '');
  return base ? `${base}${path}` : path;
}
