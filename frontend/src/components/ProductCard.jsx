import { Link } from 'react-router-dom';
import { formatPrice } from '../lib/format';
import { PLACEMENT } from '../lib/care';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/producto/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-stone-100">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {!product.inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-stone-800 px-2.5 py-1 text-xs font-semibold text-white">
            Agotado
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs uppercase tracking-wide text-emerald-700">{product.category}</p>
        <h3 className="font-semibold text-stone-900">{product.name}</h3>
        {product.scientificName && <p className="text-xs italic text-stone-500">{product.scientificName}</p>}
        <div className="mt-auto flex items-end justify-between pt-3">
          <p className="text-sm text-stone-600">
            {product.priceFrom != null ? (
              <>
                Desde <span className="text-base font-bold text-stone-900">{formatPrice(product.priceFrom)}</span>
              </>
            ) : (
              'No disponible'
            )}
          </p>
          {product.placement && <span className="text-xs text-stone-500">{PLACEMENT[product.placement]}</span>}
        </div>
      </div>
    </Link>
  );
}
