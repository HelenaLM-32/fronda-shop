import { btnSecondary } from '../lib/ui';

/** `page` empieza en 0, igual que en la API. */
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Paginación">
      <button className={btnSecondary} disabled={page <= 0} onClick={() => onChange(page - 1)}>
        ← Anterior
      </button>
      <span className="text-sm text-stone-600">
        Página {page + 1} de {totalPages}
      </span>
      <button className={btnSecondary} disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        Siguiente →
      </button>
    </nav>
  );
}
