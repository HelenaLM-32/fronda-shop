import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { catalogApi } from '../api';
import { useFetch } from '../lib/useFetch';
import { DIFFICULTY, LIGHT, PLACEMENT, WATERING } from '../lib/care';
import { btnSecondary, container, input, label } from '../lib/ui';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';

const FILTER_KEYS = ['category', 'q', 'light', 'watering', 'difficulty', 'placement', 'petSafe', 'inStock', 'minPrice', 'maxPrice', 'sort'];

function Select({ id, text, value, options, onChange }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      <select id={id} className={input} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Todas</option>
        {Object.entries(options).map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState(params.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '');

  const page = Number(params.get('page') || 0);
  const query = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']));

  const categories = useFetch(() => catalogApi.categories(), []);
  const products = useFetch(
    (signal) => catalogApi.products({ ...query, page, size: 12 }, signal),
    [params.toString()],
  );

  // Mantiene sincronizados los campos de precio cuando se borran los filtros o cambian desde fuera.
  useEffect(() => {
    setMinPrice(params.get('minPrice') || '');
    setMaxPrice(params.get('maxPrice') || '');
  }, [params]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page'); // Un filtro nuevo siempre empieza en la primera página.
    setParams(next);
  };

  const goToPage = (p) => {
    const next = new URLSearchParams(params);
    if (p > 0) next.set('page', String(p));
    else next.delete('page');
    setParams(next);
  };

  const activeFilters = FILTER_KEYS.filter((k) => k !== 'sort' && params.get(k)).length;
  const currentCategory = (categories.data || []).find((c) => c.slug === query.category);
  const result = products.data;

  return (
    <div className={`${container} py-8`}>
      <h1 className="text-3xl font-bold text-stone-900">{currentCategory ? currentCategory.name : 'Tienda'}</h1>
      {query.q && (
        <p className="mt-1 text-sm text-stone-600">
          Resultados para «<strong>{query.q}</strong>»
        </p>
      )}

      <button className={`${btnSecondary} mt-4 lg:hidden`} onClick={() => setShowFilters((s) => !s)}>
        {showFilters ? 'Ocultar filtros' : `Filtros${activeFilters ? ` (${activeFilters})` : ''}`}
      </button>

      <div className="mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className={`${showFilters ? 'block' : 'hidden'} space-y-4 lg:block`} aria-label="Filtros">
          <Select
            id="f-category"
            text="Categoría"
            value={query.category}
            options={Object.fromEntries((categories.data || []).map((c) => [c.slug, c.name]))}
            onChange={(v) => setParam('category', v)}
          />
          <Select id="f-light" text="Luz" value={query.light} options={LIGHT} onChange={(v) => setParam('light', v)} />
          <Select id="f-watering" text="Riego" value={query.watering} options={WATERING} onChange={(v) => setParam('watering', v)} />
          <Select id="f-difficulty" text="Dificultad" value={query.difficulty} options={DIFFICULTY} onChange={(v) => setParam('difficulty', v)} />
          <Select id="f-placement" text="Ubicación" value={query.placement} options={PLACEMENT} onChange={(v) => setParam('placement', v)} />

          <div>
            <span className={label}>Precio (€)</span>
            <div className="flex items-center gap-2">
              <input
                className={input}
                type="number"
                min="0"
                placeholder="Mín."
                aria-label="Precio mínimo"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                onBlur={() => setParam('minPrice', minPrice)}
                onKeyDown={(e) => e.key === 'Enter' && setParam('minPrice', minPrice)}
              />
              <span className="text-stone-400">–</span>
              <input
                className={input}
                type="number"
                min="0"
                placeholder="Máx."
                aria-label="Precio máximo"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                onBlur={() => setParam('maxPrice', maxPrice)}
                onKeyDown={(e) => e.key === 'Enter' && setParam('maxPrice', maxPrice)}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={query.petSafe === 'true'} onChange={(e) => setParam('petSafe', e.target.checked ? 'true' : '')} />
            🐾 Segura para mascotas
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={query.inStock === 'true'} onChange={(e) => setParam('inStock', e.target.checked ? 'true' : '')} />
            Solo con stock
          </label>

          {activeFilters > 0 && (
            <button className={`${btnSecondary} w-full`} onClick={() => setParams(new URLSearchParams())}>
              Limpiar filtros
            </button>
          )}
        </aside>

        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-sm text-stone-600" aria-live="polite">
              {result ? `${result.totalElements} producto${result.totalElements === 1 ? '' : 's'}` : ' '}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-sm text-stone-600">
                Ordenar
              </label>
              <select id="sort" className={`${input} !w-auto`} value={query.sort} onChange={(e) => setParam('sort', e.target.value)}>
                <option value="">Nombre (A-Z)</option>
                <option value="name_desc">Nombre (Z-A)</option>
                <option value="newest">Novedades</option>
              </select>
            </div>
          </div>

          {products.loading && <Spinner />}
          <ErrorBox error={products.error} onRetry={products.reload} />

          {result && result.content.length === 0 && (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
              <p className="text-lg font-semibold text-stone-800">No hay productos con esos filtros</p>
              <p className="mt-1 text-sm text-stone-500">Prueba a quitar alguno para ver más resultados.</p>
            </div>
          )}

          {result && result.content.length > 0 && (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {result.content.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {result && <Pagination page={result.page} totalPages={result.totalPages} onChange={goToPage} />}
        </section>
      </div>
    </div>
  );
}
