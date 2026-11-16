import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { useToastStore } from '../store/toastStore';

window.scrollTo = () => {};

beforeEach(() => {
  localStorage.clear();
  useAuthStore.setState({ token: null, user: null });
  useCartStore.getState().reset();
  useToastStore.setState({ toasts: [] });
});

afterEach(() => cleanup());
