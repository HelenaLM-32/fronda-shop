import { Link } from 'react-router-dom';
import { ordersApi } from '../api';
import { useFetch } from '../lib/useFetch';
import { formatDate, formatPrice } from '../lib/format';
import { btnPrimary, card, container } from '../lib/ui';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';

export default function Orders() {
  const { data: orders, loading, error, reload } = useFetch(() => ordersApi.list(), []);

  return (
    <div className={`${container} py-8`}>
      <h1 className="text-3xl font-bold text-stone-900">Mis pedidos</h1>
      <div className="mt-6">
        {loading && <Spinner />}
        <ErrorBox error={error} onRetry={reload} />
        {orders && orders.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-stone-600">Todavía no has hecho ningún pedido.</p>
            <Link to="/tienda" className={`${btnPrimary} mt-4`}>
              Ir a la tienda
            </Link>
          </div>
        )}
        {orders && orders.length > 0 && (
          <ul className="space-y-3">
            {orders.map((o) => (
              <li key={o.id}>
                <Link to={`/pedidos/${o.id}`} className={`${card} flex flex-wrap items-center justify-between gap-3 p-4 transition hover:shadow-md`}>
                  <div>
                    <p className="font-semibold">Pedido #{o.id}</p>
                    <p className="text-sm text-stone-500">
                      {formatDate(o.createdAt)} · {o.items.reduce((n, i) => n + i.quantity, 0)} artículos
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={o.status} />
                    <span className="font-bold">{formatPrice(o.total)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
