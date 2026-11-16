import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useAuthStore } from '../store/authStore';
import { admin, cartWith, emptyCart, fakeApi, page, renderApp, user } from './helpers';

const order = {
  id: 77, status: 'PENDING', total: 33.79, shippingCost: 3.99, createdAt: '2026-11-10T10:00:00Z', customerName: 'Ana López', customerEmail: 'ana@example.com',
  shippingName: 'Ana', shippingAddress: 'Calle 1', shippingCity: 'Barcelona', shippingZip: '08001', shippingCountry: 'España',
  items: [{ productName: 'Monstera', variantLabel: 'Maceta 12 cm', quantity: 2, unitPrice: 14.9, lineTotal: 29.8 }],
};

describe('cart', () => {
  it('lists the lines and updates the quantity', async () => {
    useAuthStore.setState({ token: 't', user });
    const calls = fakeApi({
      'GET /api/cart': () => cartWith(1),
      'PATCH /api/cart/items/11': (_u, body) => cartWith(body.quantity),
    });
    renderApp('/carrito');
    expect(await screen.findByText('Monstera')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Añadir una unidad' }));

    await waitFor(() => expect(calls.find((c) => c.method === 'PATCH').body).toEqual({ quantity: 2 }));
    expect(await screen.findByText('2 artículos')).toBeInTheDocument();
  });

  it('shows an empty cart message', async () => {
    useAuthStore.setState({ token: 't', user });
    fakeApi({ 'GET /api/cart': () => emptyCart });
    renderApp('/carrito');
    expect(await screen.findByText('Tu carrito está vacío')).toBeInTheDocument();
  });

  it('blocks the checkout when a line has a stock problem', async () => {
    useAuthStore.setState({ token: 't', user });
    const cart = cartWith(3);
    cart.items[0] = { ...cart.items[0], available: 1, problem: true };
    fakeApi({ 'GET /api/cart': () => cart });
    renderApp('/carrito');

    expect(await screen.findByText(/Solo quedan 1 unidades/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Finalizar compra' })).not.toBeInTheDocument();
  });
});

describe('checkout', () => {
  it('validates the shipping form before calling the API', async () => {
    useAuthStore.setState({ token: 't', user });
    const calls = fakeApi({ 'GET /api/cart': () => cartWith(2) });
    renderApp('/checkout');
    await screen.findByText('Datos de envío');
    expect(screen.getByText('3,99 €')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Confirmar pedido.*33,79/ })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Confirmar pedido/ }));

    expect(await screen.findByText('Escribe tu dirección')).toBeInTheDocument();
    expect(calls.some((c) => c.method === 'POST')).toBe(false);
  });

  it('creates the order, empties the cart and shows the confirmation', async () => {
    useAuthStore.setState({ token: 't', user });
    const calls = fakeApi({
      'GET /api/cart': () => cartWith(2),
      'POST /api/orders': () => ({ status: 201, data: order }),
      'GET /api/orders/77': () => order,
    });
    renderApp('/checkout');
    await screen.findByText('Datos de envío');

    await userEvent.type(screen.getByLabelText('Dirección'), 'Calle 1');
    await userEvent.type(screen.getByLabelText('Ciudad'), 'Barcelona');
    await userEvent.type(screen.getByLabelText('Código postal'), '08001');
    await userEvent.click(screen.getByRole('button', { name: /Confirmar pedido/ }));

    expect(await screen.findByText(/Gracias por tu compra/)).toBeInTheDocument();
    const post = calls.find((c) => c.method === 'POST' && c.path === '/api/orders');
    expect(post.body).toMatchObject({ shippingName: 'Ana López', shippingCity: 'Barcelona', shippingZip: '08001' });
  });

  it('sends the customer back to the cart when the stock ran out', async () => {
    useAuthStore.setState({ token: 't', user });
    fakeApi({
      'GET /api/cart': () => cartWith(2),
      'POST /api/orders': () => ({
        status: 409,
        data: {
          code: 'INSUFFICIENT_STOCK',
          details: { name: 'Monstera', variantLabel: 'Maceta 12 cm', requested: 2, available: 1 },
        },
      }),
    });
    renderApp('/checkout');
    await screen.findByText('Datos de envío');

    await userEvent.type(screen.getByLabelText('Dirección'), 'Calle 1');
    await userEvent.type(screen.getByLabelText('Ciudad'), 'Barcelona');
    await userEvent.type(screen.getByLabelText('Código postal'), '08001');
    await userEvent.click(screen.getByRole('button', { name: /Confirmar pedido/ }));

    expect(await screen.findByText(/No hay stock suficiente de Monstera/)).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Tu carrito' })).toBeInTheDocument();
  });
});

describe('orders', () => {
  it('lets the customer cancel a pending order', async () => {
    useAuthStore.setState({ token: 't', user });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const calls = fakeApi({
      'GET /api/cart': () => emptyCart,
      'GET /api/orders/77': () => order,
      'POST /api/orders/77/cancel': () => ({ ...order, status: 'CANCELLED' }),
    });
    renderApp('/pedidos/77');

    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar pedido' }));

    await waitFor(() => expect(calls.some((c) => c.method === 'POST' && c.path === '/api/orders/77/cancel')).toBe(true));
  });
});

describe('admin', () => {
  it('keeps normal users out of the admin panel', async () => {
    useAuthStore.setState({ token: 't', user });
    fakeApi({ 'GET /api/cart': () => emptyCart, 'GET /api/categories': () => [], 'GET /api/products': () => page([]) });
    renderApp('/admin');
    expect(await screen.findByRole('heading', { name: /Encuentra tu próxima planta favorita/ })).toBeInTheDocument();
  });

  it('shows low stock and pending orders to the admin and updates the stock', async () => {
    useAuthStore.setState({ token: 't', user: admin });
    const calls = fakeApi({
      'GET /api/cart': () => emptyCart,
      'GET /api/admin/stock/low': () => [{ variantId: 31, sku: 'GER-14', productName: 'Geranio', variantLabel: 'Maceta 14 cm', stock: 0, threshold: 5 }],
      'GET /api/admin/orders': () => page([{ id: 77, customerName: 'Ana López', customerEmail: 'ana@example.com', status: 'PENDING', total: 33.79, createdAt: '2026-11-10T10:00:00Z' }]),
      'PATCH /api/admin/variants/31/stock': () => ({ id: 31 }),
    });
    renderApp('/admin');

    expect(await screen.findByText('Geranio')).toBeInTheDocument();
    expect(screen.getByText('Agotado')).toBeInTheDocument();
    expect(await screen.findByText(/#77 · Ana López/)).toBeInTheDocument();

    const input = screen.getByLabelText('Stock de Geranio');
    await userEvent.clear(input);
    await userEvent.type(input, '12');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(calls.find((c) => c.method === 'PATCH').body).toEqual({ stock: 12 }));
  });

  it('moves an order to the next status from the orders panel', async () => {
    useAuthStore.setState({ token: 't', user: admin });
    const calls = fakeApi({
      'GET /api/cart': () => emptyCart,
      'GET /api/admin/orders': () => page([{ id: 77, customerName: 'Ana López', customerEmail: 'ana@example.com', status: 'PENDING', total: 33.79, createdAt: '2026-11-10T10:00:00Z' }]),
      'GET /api/admin/orders/77': () => order,
      'PATCH /api/admin/orders/77/status': (_u, body) => ({ ...order, status: body.status }),
    });
    renderApp('/admin/pedidos?order=77');

    await userEvent.click(await screen.findByRole('button', { name: 'Marcar como preparado' }));

    await waitFor(() => expect(calls.find((c) => c.method === 'PATCH').body).toEqual({ status: 'PREPARED' }));
  });

  it('creates a product with the right payload', async () => {
    useAuthStore.setState({ token: 't', user: admin });
    const calls = fakeApi({
      'GET /api/cart': () => emptyCart,
      'GET /api/admin/categories': () => [{ id: 1, name: 'Plantas de interior', slug: 'plantas-de-interior', productCount: 3 }],
      'POST /api/admin/products': () => ({ status: 201, data: { id: 99, name: 'Ficus', categoryId: 1, variants: [], active: true } }),
      'GET /api/admin/products/99': () => ({ id: 99, name: 'Ficus', categoryId: 1, variants: [], active: true }),
    });
    renderApp('/admin/productos/nuevo');

    await userEvent.type(await screen.findByLabelText('Nombre *'), 'Ficus');
    await userEvent.selectOptions(screen.getByLabelText('Categoría *'), '1');
    await userEvent.selectOptions(screen.getByLabelText('Luz'), 'MEDIUM');
    await userEvent.selectOptions(screen.getByLabelText('Mascotas'), 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

    await waitFor(() => {
      const post = calls.find((c) => c.method === 'POST' && c.path === '/api/admin/products');
      expect(post.body).toMatchObject({ name: 'Ficus', categoryId: 1, light: 'MEDIUM', petSafe: false, watering: null, active: true });
    });
    expect(await screen.findByText('Variantes, precio y stock')).toBeInTheDocument();
  });
});
