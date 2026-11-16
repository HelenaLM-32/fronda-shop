import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { catalogApi } from '../api';
import { useFetch } from '../lib/useFetch';
import { formatPrice } from '../lib/format';
import { btnPrimary, container, input, label } from '../lib/ui';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { toast } from '../store/toastStore';
import CareBadges from '../components/CareBadges';
import ProductImage from '../components/ProductImage';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const token = useAuthStore((s) => s.token);
  const addToCart = useCartStore((s) => s.add);

  const { data: product, loading, error, reload } = useFetch(() => catalogApi.product(slug), [slug]);
  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!product) return;
    const first = product.variants.find((v) => v.stock > 0) || product.variants[0];
    setVariantId(first ? first.id : null);
    setQuantity(1);
  }, [product]);

  if (loading) return <Spinner />;
  if (error?.status === 404) {
    return (
      <div className={`${container} py-20 text-center`}>
        <h1 className="text-2xl font-bold">No hemos encontrado ese producto</h1>
        <Link to="/tienda" className={`${btnPrimary} mt-6`}>
          Volver a la tienda
        </Link>
      </div>
    );
  }
  if (error) {
    return (
      <div className={`${container} py-10`}>
        <ErrorBox error={error} onRetry={reload} />
      </div>
    );
  }
  if (!product) return null;

  const variant = product.variants.find((v) => v.id === variantId)
    || product.variants.find((v) => v.stock > 0)
    || product.variants[0];
  const maxQuantity = variant ? Math.min(variant.stock, 10) : 0;

  const onAdd = async () => {
    if (!token) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setBusy(true);
    try {
      await addToCart(variant.id, quantity);
      toast.success(`${product.name} añadida al carrito`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`${container} py-8`}>
      <nav className="mb-6 text-sm text-stone-500" aria-label="Migas de pan">
        <Link to="/tienda" className="hover:underline">
          Tienda
        </Link>{' '}
        /{' '}
        <Link to={`/tienda?category=${product.categorySlug}`} className="hover:underline">
          {product.category}
        </Link>{' '}
        / <span className="text-stone-800">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
          <ProductImage src={product.imageUrl} alt={product.name} className="aspect-square w-full object-cover" />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-stone-900">{product.name}</h1>
          {product.scientificName && <p className="mt-1 italic text-stone-500">{product.scientificName}</p>}

          <div className="mt-4">
            <CareBadges product={product} />
          </div>

          {product.description && <p className="mt-5 leading-relaxed text-stone-700">{product.description}</p>}

          {product.variants.length === 0 ? (
            <p className="mt-8 rounded-lg bg-stone-100 p-4 text-sm text-stone-600">Ahora mismo no está disponible.</p>
          ) : (
            <div className="mt-8 space-y-5">
              <fieldset>
                <legend className={label}>Formato</legend>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const selected = v.id === variant?.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setVariantId(v.id);
                          setQuantity(1);
                        }}
                        aria-pressed={selected}
                        className={`rounded-lg border px-4 py-2 text-left text-sm transition ${
                          selected ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-200' : 'border-stone-300 bg-white hover:border-emerald-500'
                        } ${v.stock === 0 ? 'opacity-60' : ''}`}
                      >
                        <span className="block font-medium">{v.label}</span>
                        <span className="block text-stone-600">{formatPrice(v.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {variant && (
                <>
                  <p className="text-3xl font-bold text-stone-900">{formatPrice(variant.price)}</p>
                  <p className={`text-sm font-medium ${variant.stock === 0 ? 'text-red-700' : variant.stock <= 5 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {variant.stock === 0 ? 'Agotado' : variant.stock <= 5 ? `¡Últimas ${variant.stock} unidades!` : 'Disponible'}
                  </p>

                  <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-end sm:gap-4">
                    <div>
                      <label htmlFor="qty" className={label}>
                        Cantidad
                      </label>
                      <select
                        id="qty"
                        className={`${input} !w-24`}
                        value={quantity}
                        disabled={maxQuantity === 0}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                      >
                        {Array.from({ length: Math.max(maxQuantity, 1) }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button className={`${btnPrimary} w-full sm:w-auto sm:flex-1 sm:px-8`} disabled={busy || variant.stock === 0} onClick={onAdd}>
                      {variant.stock === 0 ? 'Agotado' : busy ? 'Añadiendo...' : 'Añadir al carrito'}
                    </button>
                  </div>
                  {!token && variant.stock > 0 && (
                    <p className="text-xs text-stone-500">Necesitas iniciar sesión para añadir productos al carrito.</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
