import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../App';

/**
 * Simulación sencilla del backend: `routes` asocia "MÉTODO /ruta" (se permiten regex, sin query string)
 * con una función (url, body) => data | { status, data }.
 * Cada llamada se registra en `calls` para que las pruebas comprueben qué envió la interfaz.
 */
export function fakeApi(routes) {
  const calls = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init = {}) => {
    const url = new URL(String(input), 'http://localhost');
    const method = (init.method || 'GET').toUpperCase();
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ method, path: url.pathname, query: url.search, body, headers: init.headers || {} });

    const key = Object.keys(routes).find((k) => {
      const [m, p] = k.split(' ');
      return m === method && new RegExp(`^${p}$`).test(url.pathname);
    });
    if (!key) return new Response(JSON.stringify({ code: 'HTTP_ERROR', details: { status: 500 } }), { status: 500 });

    const result = await routes[key](url, body);
    // Un «sobre» es { status: <number>, data }; cualquier otra cosa (p. ej., un pedido, que tiene su propio
    // campo `status` de tipo string) es el propio cuerpo de la respuesta.
    const isEnvelope = result && typeof result.status === 'number' && 'data' in result;
    const status = isEnvelope ? result.status : 200;
    const data = isEnvelope ? result.data : result;
    if (status === 204) return new Response(null, { status });
    return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
  });
  return calls;
}

export function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

export const page = (content) => ({ content, page: 0, size: 12, totalElements: content.length, totalPages: 1 });

export const monstera = {
  id: 1, name: 'Monstera', slug: 'monstera', scientificName: 'Monstera deliciosa', imageUrl: null,
  category: 'Plantas de interior', categorySlug: 'plantas-de-interior', light: 'MEDIUM', watering: 'MEDIUM',
  difficulty: 'EASY', petSafe: false, placement: 'INDOOR', priceFrom: 14.9, inStock: true,
};

export const monsteraDetail = {
  ...monstera, categoryId: 1, description: 'Hojas grandes y perforadas.', active: true,
  variants: [
    { id: 11, sku: 'MON-12', label: 'Maceta 12 cm', price: 14.9, stock: 25, lowStockThreshold: 5, active: true },
    { id: 12, sku: 'MON-19', label: 'Maceta 19 cm', price: 29.9, stock: 0, lowStockThreshold: 5, active: true },
  ],
};

export const categories = [
  { id: 1, name: 'Plantas de interior', slug: 'plantas-de-interior' },
  { id: 2, name: 'Semillas', slug: 'semillas' },
];

export const cartWith = (quantity) => ({
  items: [{
    variantId: 11, productName: 'Monstera', productSlug: 'monstera', imageUrl: null, variantLabel: 'Maceta 12 cm',
    unitPrice: 14.9, quantity, lineTotal: 14.9 * quantity, available: 25, problem: false,
  }],
  itemCount: quantity,
  total: 14.9 * quantity,
  shippingCost: 3.99,
});

export const emptyCart = { items: [], itemCount: 0, total: 0, shippingCost: 3.99 };

export const user = { id: 5, name: 'Ana López', email: 'ana@example.com', role: 'USER' };
export const admin = { id: 1, name: 'Admin', email: 'admin@fronda.local', role: 'ADMIN' };
