import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ordersApi } from '../api';
import { useFetch } from '../lib/useFetch';
import { btnDanger, container } from '../lib/ui';
import { toast } from '../store/toastStore';
import OrderDetailView from '../components/OrderDetailView';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { data: order, loading, error, reload } = useFetch(() => ordersApi.get(id), [id]);
  const [cancelling, setCancelling] = useState(false);

  const cancel = async () => {
    if (!window.confirm('¿Seguro que quieres cancelar este pedido?')) return;
    setCancelling(true);
    try {
      await ordersApi.cancel(id);
      toast.success('Pedido cancelado');
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className={`${container} py-8`}>
      <Link to="/pedidos" className="text-sm text-emerald-700 hover:underline">
        ← Mis pedidos
      </Link>

      {location.state?.justOrdered && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <strong>¡Gracias por tu compra!</strong> Hemos recibido tu pedido. (Es un proyecto de portfolio: no se cobra ni se envía nada.)
        </div>
      )}

      <div className="mt-6">
        {loading && <Spinner />}
        <ErrorBox error={error} onRetry={reload} />
        {order && (
          <>
            <OrderDetailView order={order} />
            {order.status === 'PENDING' && (
              <button className={`${btnDanger} mt-5`} disabled={cancelling} onClick={cancel}>
                {cancelling ? 'Cancelando...' : 'Cancelar pedido'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
