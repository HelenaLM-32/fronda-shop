import { useAuthStore } from '../store/authStore';
import { getErrorMessage } from '../lib/errors';

const BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(status, code, details = {}, fieldErrors = {}) {
    super(getErrorMessage(code, details));
    this.status = status;
    this.code = code;
    this.details = details;
    this.fieldErrors = fieldErrors;
  }
}

/** Envoltorio de fetch: añade el JWT, analiza el JSON y lanza ApiError si hay un error. */
export async function api(path, { method = 'GET', body, formData, signal } = {}) {
  const headers = {};
  const token = useAuthStore.getState().token;
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (formData) {
    payload = formData; // the browser sets the multipart Content-Type itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${BASE}/api${path}`, { method, headers, body: payload, signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError(0, 'NETWORK_ERROR');
  }

  if (response.status === 204) return null;
  const responseText = await response.text();
  let data = null;
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    // Si recibimos un 401 con un token, ha caducado o ya no es válido: cierra la sesión.
    if (response.status === 401 && token) useAuthStore.getState().logout();
    const code = data?.code || (response.status === 413 ? 'FILE_TOO_LARGE' : 'HTTP_ERROR');
    const details = data?.details || { status: response.status };
    throw new ApiError(response.status, code, details, data?.fieldErrors);
  }
  return data;
}

export function toQuery(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== false) search.set(key, String(value));
  });
  const text = search.toString();
  return text ? `?${text}` : '';
}
