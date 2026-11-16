import { create } from 'zustand';
import { cartApi } from '../api';

const empty = { items: [], itemCount: 0, total: 0, shippingCost: 0 };

/** El carrito se guarda en la base de datos (por usuario); este almacén es solo una copia de lo que devuelve la API. */
export const useCartStore = create((set) => {
  const apply = (cart) => set({
    items: cart.items,
    itemCount: cart.itemCount,
    total: cart.total,
    shippingCost: cart.shippingCost,
    loaded: true,
  });
  return {
    ...empty,
    loaded: false,
    reset: () => set({ ...empty, loaded: false }),
    load: async () => apply(await cartApi.get()),
    add: async (variantId, quantity = 1) => apply(await cartApi.add(variantId, quantity)),
    setQuantity: async (variantId, quantity) => apply(await cartApi.setQuantity(variantId, quantity)),
    remove: async (variantId) => apply(await cartApi.remove(variantId)),
    clear: async () => apply(await cartApi.clear()),
  };
});
