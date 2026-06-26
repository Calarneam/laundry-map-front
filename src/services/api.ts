export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const STORAGE_BASE_URL: string = API_BASE_URL.replace(/\/api$/, '');

/** Préfixe `path` par STORAGE_BASE_URL, sauf si c'est déjà une URL absolue (ex: logo WI-LINE hébergé ailleurs). */
export function resolveMediaUrl(path: string): string {
  return /^https?:\/\//i.test(path) ? path : `${STORAGE_BASE_URL}${path}`;
}

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const data = await response.json();
    if (data.message) {
      data.error = data.message;
      data.message = undefined;
    }
    
    throw new Error(data.error || `HTTP error! status: ${response.status}`);
  }

  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }

  return response.json();
}
