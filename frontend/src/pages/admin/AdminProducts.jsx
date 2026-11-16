import { useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import { useFetch } from '../../lib/useFetch';
import { btnDanger, btnPrimary, btnSecondary, card, input } from '../../lib/ui';
import { toast } from '../../store/toastStore';
import Pagination from '../../components/Pagination';
import ProductImage from '../../components/ProductImage';
import Spinner from '../../components/Spinner';
import ErrorBox from '../../components/ErrorBox';

export default function AdminProducts() {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const { data, loading, error, reload } = useFetch(() => adminApi.products({ q, page, size: 15 }), [q, page]);

  const search = (event) => {
    event.preventDefault();
    setPage(0);
    setQ(text.trim());
  };

  const hide = async (product) => {
    if (!window.confirm(`¿Ocultar «${product.name}» de la tienda? Podrás volver a activarlo editándolo.`)) return;
    try {
      await adminApi.deactivateProduct(product.id);
      toast.success('Producto oculto');
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={search} className="flex gap-2" role="search">
          <input className={`${input} !w-64`} placeholder="Buscar producto..." value={text} onChange={(e) => setText(e.target.value)} aria-label="Buscar producto" />
          <button className={btnSecondary} type="submit">
            Buscar
          </button>
        </form>
        <Link to="/admin/productos/nuevo" className={btnPrimary}>
          + Nuevo producto
        </Link>
      </div>

      {loading && <Spinner />}
      <ErrorBox error={error} onRetry={reload} />

      {data && (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3 text-right">Variantes</th>
                <th className="px-4 py-3 text-right">Stock total</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {data.content.map((p) => (
                <tr key={p.id} className="border-b border-stone-100 last:border-0">
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      <ProductImage src={p.imageUrl} alt="" className="h-10 w-10 rounded object-cover" />
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2 text-stone-600">{p.category}</td>
                  <td className="px-4 py-2 text-right">{p.variantCount}</td>
                  <td className="px-4 py-2 text-right">{p.totalStock}</td>
                  <td className="px-4 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}>
                      {p.active ? 'Visible' : 'Oculto'}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-2">
                      <Link to={`/admin/productos/${p.id}`} className={btnSecondary}>
                        Editar
                      </Link>
                      {p.active && (
                        <button className={btnDanger} onClick={() => hide(p)}>
                          Ocultar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                    No hay productos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </div>
  );
}
