const API = import.meta.env.VITE_API_URL || '';
export const PLACEHOLDER = '/images/placeholder.svg';

/**
 * Las imágenes de producto pueden ser:
 *  - '/uploads/...'                 -> archivo subido y servido por el backend
 *  - 'https://...'                  -> URL externa
 */
export function resolveImage(url) {
  if (!url) return PLACEHOLDER;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/uploads/')) {
    const path = url.slice('/uploads/'.length);
    const normalizedPath = !API && !path.includes('/') ? `/uploads/products/${path}` : url;
    return `${API}${normalizedPath}`;
  }
  return url;
}
