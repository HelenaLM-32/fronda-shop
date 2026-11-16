import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ordersApi } from '../api';
import { formatPrice } from '../lib/format';
import { btnPrimary, card, container, input, label } from '../lib/ui';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { toast } from '../store/toastStore';
import Spinner from '../components/Spinner';

const REQUIRED = {
  shippingName: 'Escribe tu nombre',
  shippingAddress: 'Escribe tu dirección',
  shippingCity: 'Escribe tu ciudad',
  shippingZip: 'Escribe tu código postal',
};

export default function Checkout() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { items, total, shippingCost, loaded, load } = useCartStore();
  const [form, setForm] = useState({
    shippingName: user?.name || '',
    shippingAddress: '',
    shippingCity: '',
    shippingZip: '',
    shippingCountry: 'España',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    load().catch((e) => toast.error(e.message));
  }, [load]);

  if (!loaded) return <Spinner />;
  if (items.length === 0) {
    return (
      <div className={`${container} py-20 text-center`}>
        <h1 className="text-2xl font-bold">No hay nada que pagar todavía</h1>
        <Link to="/tienda" className={`${btnPrimary} mt-6`}>
          Ir a la tienda
        </Link>
      </div>
    );
  }

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    Object.entries(REQUIRED).forEach(([field, message]) => {
      if (!form[field].trim()) found[field] = message;
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const order = await ordersApi.create(form);
      useCartStore.getState().reset();
      toast.success('¡Pedido realizado!');
      navigate(`/pedidos/${order.id}`, { replace: true, state: { justOrdered: true } });
    } catch (e) {
      toast.error(e.message);
      load().catch(() => {}); // the stock may have changed: refresh the cart
      if (e.status === 409) navigate('/carrito');
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, text, props = {}) => (
    <div>
      <label htmlFor={name} className={label}>
        {text}
      </label>
      <input id={name} className={input} value={form[name]} onChange={update(name)} aria-invalid={!!errors[name]} {...props} />
      {errors[name] && <p className="mt-1 text-xs text-red-700">{errors[name]}</p>}
    </div>
  );

  return (
    <div className={`${container} py-8`}>
      <h1 className="text-3xl font-bold text-stone-900">Finalizar compra</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <form onSubmit={submit} className={`${card} space-y-4 p-6`} noValidate>
          <h2 className="text-lg font-bold">Datos de envío</h2>
          {field('shippingName', 'Nombre completo', { autoComplete: 'name' })}
          {field('shippingAddress', 'Dirección', { autoComplete: 'street-address' })}
          <div className="grid gap-4 sm:grid-cols-2">
            {field('shippingCity', 'Ciudad', { autoComplete: 'address-level2' })}
            {field('shippingZip', 'Código postal', { autoComplete: 'postal-code' })}
          </div>
          {field('shippingCountry', 'País', { autoComplete: 'country-name' })}
          <p className="rounded-lg bg-stone-100 p-3 text-xs text-stone-600">
            Los pedidos de esta demo no se cobran ni se envían. El coste fijo de envío es orientativo.
          </p>
          <button type="submit" className={`${btnPrimary} w-full sm:w-auto`} disabled={submitting}>
            {submitting ? 'Realizando pedido...' : `Confirmar pedido · ${formatPrice(total + shippingCost)}`}
          </button>
        </form>

        <aside className={`${card} h-fit space-y-3 p-5`}>
          <h2 className="text-lg font-bold">Tu pedido</h2>
          <ul className="space-y-2 text-sm">
            {items.map((i) => (
              <li key={i.variantId} className="flex min-w-0 justify-between gap-2">
                <span className="min-w-0 break-words">
                  {i.quantity} × {i.productName} <span className="text-stone-500">({i.variantLabel})</span>
                </span>
                <span className="shrink-0">{formatPrice(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-sm text-stone-600">
            <span>Productos</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="flex justify-between text-sm text-stone-600">
            <span>Envío (tarifa fija)</span>
            <span>{formatPrice(shippingCost)}</span>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(total + shippingCost)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
