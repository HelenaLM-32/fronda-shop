import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminApi } from '../../api';
import { useFetch } from '../../lib/useFetch';
import { formatDate, formatPrice } from '../../lib/format';
import { NEXT_STATUSES, ORDER_STATUS } from '../../lib/care';
import { btnDanger, btnPrimary, card, input } from '../../lib/ui';
import { toast } from '../../store/toastStore';
import OrderDetailView from '../../components/OrderDetailView';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import ErrorBox from '../../components/ErrorBox';

const ACTION_LABELS = {
  PREPARED: 'Marcar como preparado',
  SHIPPED: 'Marcar como enviado',
  DELIVERED: 'Marcar como entregado',
  CANCELLED: 'Cancelar pedido',
};

function OrderPanel({ id, onChanged }) {
  const { data: order, loading, error, reload } = useFetch(() => adminApi.order(id), [id]);
  const [busy, setBusy] = useState(false);

  const change = async (status) => {
    if (status === 'CANCELLED' && !window.confirm('¿Cancelar el pedido? El stock volverá a estar disponible.')) return;
    setBusy(true);
    try {
      await adminApi.setOrderStatus(id, status);
      toast.success(`Pedido #${id}: ${ORDER_STATUS[status].toLowerCase()}`);
      reload();
      onChanged();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading && !order) return <Spinner />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!order) return null;

  const next = NEXT_STATUSES[order.status] || [];
  return (
    <div className="space-y-4">
      <OrderDetailView order={order} showCustomer />
      <div className="flex flex-wrap gap-2">
        {next.map((status) => (
          <button key={status} disabled={busy} className={status === 'CANCELLED' ? btnDanger : btnPrimary} onClick={() => change(status)}>
            {ACTION_LABELS[status]}
          </button>
        ))}
        {next.length === 0 && <p className="text-sm text-stone-500">Este pedido ya no puede cambiar de estado.</p>}
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const selected = params.get('order');

  const { data, loading, error, reload } = useFetch(() => adminApi.orders({ status, page, size: 15 }), [status, page]);

  const select = (id) => {
    const next = new URLSearchParams(params);
    next.set('order', String(id));
    setParams(next);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_28rem]">
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <label htmlFor="status" className="text-sm text-stone-600">
            Estado
          </label>
          <select id="status" className={`${input} !w-auto`} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
            <option value="">Todos</option>
            {Object.entries(ORDER_STATUS).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </div>

        {loading && !data && <Spinner />}
        <ErrorBox error={error} onRetry={reload} />
        {data && (
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-4 py-3">Pedido</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => select(o.id)}
                    className={`cursor-pointer border-b border-stone-100 last:border-0 hover:bg-stone-50 ${String(o.id) === selected ? 'bg-emerald-50' : ''}`}
                  >
                    <td className="px-4 py-3 font-semibold">#{o.id}</td>
                    <td className="px-4 py-3">
                      {o.customerName}
                      <span className="block text-xs text-stone-500">{o.customerEmail}</span>
                    </td>
                    <td className="px-4 py-3 text-stone-600">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                  </tr>
                ))}
                {data.content.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                      No hay pedidos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
      </section>

      <aside>
        {selected ? (
          <OrderPanel key={selected} id={selected} onChanged={reload} />
        ) : (
          <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
            Elige un pedido de la lista para ver su detalle y cambiar su estado.
          </p>
        )}
      </aside>
    </div>
  );
}
