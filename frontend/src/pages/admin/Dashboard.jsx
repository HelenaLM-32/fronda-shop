import { useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import { useFetch } from '../../lib/useFetch';
import { formatDate, formatPrice } from '../../lib/format';
import { btnSecondary, card, input } from '../../lib/ui';
import { toast } from '../../store/toastStore';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import ErrorBox from '../../components/ErrorBox';

function StockEditor({ item, onSaved }) {
  const [value, setValue] = useState(String(item.stock));
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const stock = Number(value);
    if (!Number.isInteger(stock) || stock < 0) return toast.error('El stock debe ser un número entero, 0 o más.');
    setBusy(true);
    try {
      await adminApi.setStock(item.variantId, stock);
      toast.success('Stock actualizado');
      onSaved();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input className={`${input} !w-20`} type="number" min="0" value={value} onChange={(e) => setValue(e.target.value)} aria-label={`Stock de ${item.productName}`} />
      <button className={btnSecondary} disabled={busy} onClick={save}>
        Guardar
      </button>
    </div>
  );
}

export default function Dashboard() {
  const low = useFetch(() => adminApi.lowStock(), []);
  const pending = useFetch(() => adminApi.orders({ status: 'PENDING', size: 5 }), []);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className={`${card} p-5`}>
        <h2 className="text-lg font-bold">Stock bajo</h2>
        <p className="mb-3 text-sm text-stone-500">Variantes en su umbral de stock o por debajo.</p>
        {low.loading && <Spinner />}
        <ErrorBox error={low.error} onRetry={low.reload} />
        {low.data && low.data.length === 0 && <p className="text-sm text-emerald-700">Todo el stock está en buen nivel.</p>}
        {low.data && low.data.length > 0 && (
          <ul className="divide-y divide-stone-100">
            {low.data.map((item) => (
              <li key={item.variantId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold">{item.productName}</p>
                  <p className="text-xs text-stone-500">
                    {item.variantLabel} · {item.sku} ·{' '}
                    <span className={item.stock === 0 ? 'font-bold text-red-700' : 'font-bold text-amber-700'}>
                      {item.stock === 0 ? 'Agotado' : `Quedan ${item.stock}`}
                    </span>
                  </p>
                </div>
                <StockEditor key={`${item.variantId}-${item.stock}`} item={item} onSaved={low.reload} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={`${card} p-5`}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Pedidos pendientes</h2>
          <Link to="/admin/pedidos" className="text-sm font-semibold text-emerald-700 hover:underline">
            Ver todos →
          </Link>
        </div>
        <p className="mb-3 text-sm text-stone-500">Los últimos pedidos por preparar.</p>
        {pending.loading && <Spinner />}
        <ErrorBox error={pending.error} onRetry={pending.reload} />
        {pending.data && pending.data.content.length === 0 && <p className="text-sm text-emerald-700">No hay pedidos pendientes.</p>}
        {pending.data && pending.data.content.length > 0 && (
          <ul className="divide-y divide-stone-100">
            {pending.data.content.map((o) => (
              <li key={o.id}>
                <Link to={`/admin/pedidos?order=${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-stone-50">
                  <div>
                    <p className="text-sm font-semibold">
                      #{o.id} · {o.customerName}
                    </p>
                    <p className="text-xs text-stone-500">{formatDate(o.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={o.status} />
                    <span className="text-sm font-bold">{formatPrice(o.total)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
