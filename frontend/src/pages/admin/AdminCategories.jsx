import { useState } from 'react';
import { adminApi } from '../../api';
import { useFetch } from '../../lib/useFetch';
import { btnDanger, btnPrimary, btnSecondary, card, input } from '../../lib/ui';
import { toast } from '../../store/toastStore';
import Spinner from '../../components/Spinner';
import ErrorBox from '../../components/ErrorBox';

function CategoryRow({ category, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);

  const run = async (action, okMessage) => {
    try {
      await action();
      toast.success(okMessage);
      setEditing(false);
      onChanged();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      {editing ? (
        <div className="flex gap-2">
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre de la categoría" autoFocus />
          <button className={btnPrimary} onClick={() => run(() => adminApi.renameCategory(category.id, name), 'Categoría renombrada')}>
            Guardar
          </button>
          <button className={btnSecondary} onClick={() => { setEditing(false); setName(category.name); }}>
            Cancelar
          </button>
        </div>
      ) : (
        <div>
          <p className="font-semibold">{category.name}</p>
          <p className="text-xs text-stone-500">
            /{category.slug} · {category.productCount} producto{category.productCount === 1 ? '' : 's'}
          </p>
        </div>
      )}
      {!editing && (
        <div className="flex gap-2">
          <button className={btnSecondary} onClick={() => setEditing(true)}>
            Renombrar
          </button>
          <button
            className={btnDanger}
            onClick={() => window.confirm(`¿Eliminar la categoría «${category.name}»?`) && run(() => adminApi.deleteCategory(category.id), 'Categoría eliminada')}
          >
            Eliminar
          </button>
        </div>
      )}
    </li>
  );
}

export default function AdminCategories() {
  const { data, loading, error, reload } = useFetch(() => adminApi.categories(), []);
  const [name, setName] = useState('');

  const add = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    try {
      await adminApi.createCategory(name.trim());
      toast.success('Categoría creada');
      setName('');
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <form onSubmit={add} className="flex gap-2">
        <input className={input} placeholder="Nueva categoría..." value={name} onChange={(e) => setName(e.target.value)} aria-label="Nueva categoría" />
        <button className={btnPrimary} type="submit">
          Añadir
        </button>
      </form>

      {loading && <Spinner />}
      <ErrorBox error={error} onRetry={reload} />
      {data && (
        <ul className={`${card} divide-y divide-stone-100 px-5`}>
          {data.map((c) => (
            <CategoryRow key={`${c.id}-${c.name}`} category={c} onChanged={reload} />
          ))}
        </ul>
      )}
      <p className="text-xs text-stone-500">Una categoría solo se puede eliminar si no tiene productos.</p>
    </div>
  );
}
