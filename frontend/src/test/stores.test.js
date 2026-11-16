import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore, isAdmin } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { api } from '../api/client';

describe('auth store', () => {
  beforeEach(() => useAuthStore.getState().logout());

  it('keeps the session and clears it on logout', () => {
    useAuthStore.getState().setSession({ token: 't', user: { id: 1, role: 'USER' } });
    expect(useAuthStore.getState().token).toBe('t');
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('knows who is an admin', () => {
    expect(isAdmin({ role: 'ADMIN' })).toBe(true);
    expect(isAdmin({ role: 'USER' })).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });
});

describe('cart store', () => {
  it('resets to an empty cart', () => {
    useCartStore.setState({ items: [{ variantId: 1 }], itemCount: 3, total: 10 });
    useCartStore.getState().reset();
    expect(useCartStore.getState().itemCount).toBe(0);
    expect(useCartStore.getState().items).toEqual([]);
  });
});

describe('api client', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
    vi.restoreAllMocks();
  });

  it('sends the token and parses the JSON', async () => {
    useAuthStore.getState().setSession({ token: 'abc', user: { id: 1 } });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    const data = await api('/cart');
    expect(data).toEqual({ ok: true });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
  });

  it('closes the session when the token is rejected', async () => {
    useAuthStore.getState().setSession({ token: 'expired', user: { id: 1 } });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 401, code: 'AUTHENTICATION_REQUIRED' }), { status: 401 }),
    );
    await expect(api('/cart')).rejects.toMatchObject({ status: 401 });
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('does not log out on a wrong password (no token was sent)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 401, code: 'INVALID_CREDENTIALS' }), { status: 401 }),
    );
    await expect(api('/auth/login', { method: 'POST', body: {} })).rejects.toThrow('Email o contraseña incorrectos.');
  });

  it('turns a network failure into a friendly error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(api('/cart')).rejects.toMatchObject({ status: 0 });
  });
});
