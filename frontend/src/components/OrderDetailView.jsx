import { formatDate, formatPrice } from '../lib/format';
import { card } from '../lib/ui';
import StatusBadge from './StatusBadge';

/** Compartido por la página de pedidos del cliente y el panel de administración. */
export default function OrderDetailView({ order, showCustomer = false }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-bold">Pedido #{order.id}</h2>
        <StatusBadge status={order.status} />
        <span className="text-sm text-stone-500">{formatDate(order.createdAt)}</span>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Cant.</th>
              <th className="px-4 py-3 text-right">Precio</th>
              <th className="px-4 py-3 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index} className="border-b border-stone-100 last:border-0">
                <td className="px-4 py-3">
                  {item.productName} <span className="text-stone-500">({item.variantLabel})</span>
                </td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3 text-right">{formatPrice(item.unitPrice)}</td>
                <td className="px-4 py-3 text-right">{formatPrice(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-stone-200">
              <td className="px-4 py-3" colSpan={3}>
                Envío
              </td>
              <td className="px-4 py-3 text-right">{formatPrice(order.shippingCost)}</td>
            </tr>
            <tr className="border-t border-stone-200 font-bold">
              <td className="px-4 py-3" colSpan={3}>
                Total
              </td>
              <td className="px-4 py-3 text-right">{formatPrice(order.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className={`${card} p-4 text-sm`}>
          <h3 className="mb-1 font-semibold">Envío</h3>
          <p>{order.shippingName}</p>
          <p>{order.shippingAddress}</p>
          <p>
            {order.shippingZip} {order.shippingCity}
          </p>
          <p>{order.shippingCountry}</p>
        </div>
        {showCustomer && (
          <div className={`${card} p-4 text-sm`}>
            <h3 className="mb-1 font-semibold">Cliente</h3>
            <p>{order.customerName}</p>
            <p className="text-stone-500">{order.customerEmail}</p>
          </div>
        )}
      </div>
    </div>
  );
}
