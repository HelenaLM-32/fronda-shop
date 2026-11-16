import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../lib/format';
import { btnPrimary, btnSecondary, card, container } from '../lib/ui';
import { useCartStore } from '../store/cartStore';
import { toast } from '../store/toastStore';
import ProductImage from '../components/ProductImage';
import Spinner from '../components/Spinner';

export default function Cart() {
  const { items, total, shippingCost, itemCount, loaded, load, setQuantity, remove, clear } = useCartStore();
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    load().catch((e) => toast.error(e.message));
  }, [load]);

  const run = async (variantId, action) => {
    setBusyId(variantId);
    try {
      await action();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  };

  if (!loaded) return <Spinner />;

  if (items.length === 0) {
    return (
      <div className={`${container} py-20 text-center`}>
        <h1 className="text-2xl font-bold">Tu carrito está vacío</h1>
        <p className="mt-1 text-stone-500">Date una vuelta por la tienda y encuentra tu próxima planta.</p>
        <Link to="/tienda" className={`${btnPrimary} mt-6`}>
          Ir a la tienda
        </Link>
      </div>
    );
  }

  const hasProblems = items.some((i) => i.problem);

  return (
    <div className={`${container} py-8`}>
      <h1 className="text-3xl font-bold text-stone-900">Tu carrito</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.variantId} className={`${card} flex min-w-0 gap-3 p-3 sm:gap-4 sm:p-4 ${item.problem ? 'border-amber-400' : ''}`}>
              <Link to={`/producto/${item.productSlug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:h-24 sm:w-24">
                <ProductImage src={item.imageUrl} alt={item.productName} className="h-full w-full object-cover" />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:justify-between sm:gap-2">
                  <div className="min-w-0">
                    <Link to={`/producto/${item.productSlug}`} className="break-words font-semibold hover:underline">
                      {item.productName}
                    </Link>
                    <p className="break-words text-sm text-stone-500">{item.variantLabel}</p>
                  </div>
                  <p className="shrink-0 font-semibold">{formatPrice(item.lineTotal)}</p>
                </div>

                {item.problem && (
                  <p className="text-sm font-medium text-amber-700">
                    {item.available === 0 ? 'Este producto se ha agotado.' : `Solo quedan ${item.available} unidades.`} Ajusta la cantidad o quítalo.
                  </p>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
                  <div className="flex items-center rounded-lg border border-stone-300">
                    <button
                      className="px-3 py-1 text-lg hover:bg-stone-100 disabled:opacity-40"
                      aria-label="Quitar una unidad"
                      disabled={busyId === item.variantId || item.quantity <= 1}
                      onClick={() => run(item.variantId, () => setQuantity(item.variantId, item.quantity - 1))}
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-sm" aria-live="polite">
                      {item.quantity}
                    </span>
                    <button
                      className="px-3 py-1 text-lg hover:bg-stone-100 disabled:opacity-40"
                      aria-label="Añadir una unidad"
                      disabled={busyId === item.variantId || item.quantity >= Math.min(item.available, 99)}
                      onClick={() => run(item.variantId, () => setQuantity(item.variantId, item.quantity + 1))}
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm text-stone-500">{formatPrice(item.unitPrice)} / ud.</span>
                  <button
                    className="ml-auto text-sm text-red-700 hover:underline"
                    disabled={busyId === item.variantId}
                    onClick={() => run(item.variantId, () => remove(item.variantId))}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className={`${card} h-fit space-y-4 p-5`}>
          <h2 className="text-lg font-bold">Resumen</h2>
          <div className="flex justify-between text-sm text-stone-600">
            <span>
              {itemCount} artículo{itemCount === 1 ? '' : 's'}
            </span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="flex justify-between text-sm text-stone-600">
            <span>Envío</span>
            <span>{formatPrice(shippingCost)}</span>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-4 text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(total + shippingCost)}</span>
          </div>
          {hasProblems ? (
            <p className="text-sm text-amber-700">Revisa los productos marcados antes de continuar.</p>
          ) : (
            <Link to="/checkout" className={`${btnPrimary} w-full`}>
              Finalizar compra
            </Link>
          )}
          <button className={`${btnSecondary} w-full`} onClick={() => run(null, clear)}>
            Vaciar carrito
          </button>
        </aside>
      </div>
    </div>
  );
}
