import { describe, expect, it } from 'vitest';
import { formatPrice } from '../lib/format';
import { ApiError, toQuery } from '../api/client';
import { getErrorMessage } from '../lib/errors';
import { resolveImage, PLACEHOLDER } from '../lib/images';
import { NEXT_STATUSES } from '../lib/care';

describe('formatPrice', () => {
  it('formats euros in Spanish', () => {
    expect(formatPrice(14.9).replace(/\s/g, ' ')).toBe('14,90 €');
  });
  it('returns empty text when there is no price', () => {
    expect(formatPrice(null)).toBe('');
  });
});

describe('toQuery', () => {
  it('skips empty values and false', () => {
    expect(toQuery({ q: 'mon', light: '', petSafe: false, page: 0 })).toBe('?q=mon&page=0');
  });
  it('returns an empty string with no params', () => {
    expect(toQuery({})).toBe('');
  });
  it('keeps true as "true"', () => {
    expect(toQuery({ petSafe: true })).toBe('?petSafe=true');
  });
});

describe('getErrorMessage', () => {
  it('uses the API error code and details to construct the displayed message', () => {
    const error = new ApiError(409, 'INSUFFICIENT_STOCK', { available: 2 });
    expect(error.code).toBe('INSUFFICIENT_STOCK');
    expect(error.message).toBe('Solo quedan 2 unidades.');
  });
  it('shows localized text for stable API error codes', () => {
    expect(getErrorMessage('INVALID_CREDENTIALS')).toBe('Email o contraseña incorrectos.');
    expect(getErrorMessage('INSUFFICIENT_STOCK', { available: 3 })).toBe('Solo quedan 3 unidades.');
  });
  it('formats stock errors using structured details', () => {
    expect(getErrorMessage('INSUFFICIENT_STOCK', {
      name: 'Monstera',
      variantLabel: 'Maceta 12 cm',
      requested: 2,
      available: 1,
    }))
      .toBe('No hay stock suficiente de Monstera (Maceta 12 cm): pediste 2 y quedan 1.');
  });
  it('uses a safe fallback for unknown codes', () => {
    expect(getErrorMessage('UNKNOWN_CODE')).toBe('Ha ocurrido un error inesperado.');
  });
});

describe('resolveImage', () => {
  it('uses the placeholder when there is no image', () => {
    expect(resolveImage(null)).toBe(PLACEHOLDER);
  });
  it('keeps external URLs and routes uploaded images through the API', () => {
    expect(resolveImage('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
    expect(resolveImage('/uploads/products/monstera.jpg')).toBe('/uploads/products/monstera.jpg');
    expect(resolveImage('/uploads/uploaded.jpg')).toBe('/uploads/products/uploaded.jpg');
  });
});

describe('order status transitions', () => {
  it('final states have no next step', () => {
    expect(NEXT_STATUSES.DELIVERED).toEqual([]);
    expect(NEXT_STATUSES.CANCELLED).toEqual([]);
  });
  it('an order can be cancelled until it ships', () => {
    expect(NEXT_STATUSES.PENDING).toContain('CANCELLED');
    expect(NEXT_STATUSES.PREPARED).toContain('CANCELLED');
    expect(NEXT_STATUSES.SHIPPED).not.toContain('CANCELLED');
  });
});
