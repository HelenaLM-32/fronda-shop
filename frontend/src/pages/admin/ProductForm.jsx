import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api';
import { useFetch } from '../../lib/useFetch';
import { DIFFICULTY, LIGHT, PLACEMENT, WATERING } from '../../lib/care';
import { btnPrimary, card, input, label } from '../../lib/ui';
import { toast } from '../../store/toastStore';
import ProductImage from '../../components/ProductImage';
import Spinner from '../../components/Spinner';
import ErrorBox from '../../components/ErrorBox';
import VariantsEditor from './VariantsEditor';

const EMPTY = {
  categoryId: '',
  name: '',
  scientificName: '',
  description: '',
  imageUrl: '',
  light: '',
  watering: '',
  difficulty: '',
  placement: '',
  petSafe: '',
  active: true,
};

const fromProduct = (p) => ({
  categoryId: String(p.categoryId),
  name: p.name,
  scientificName: p.scientificName || '',
  description: p.description || '',
  imageUrl: p.imageUrl || '',
  light: p.light || '',
  watering: p.watering || '',
  difficulty: p.difficulty || '',
  placement: p.placement || '',
  petSafe: p.petSafe === null || p.petSafe === undefined ? '' : String(p.petSafe),
  active: p.active,
});

const toPayload = (f) => ({
  categoryId: Number(f.categoryId),
  name: f.name.trim(),
  scientificName: f.scientificName.trim() || null,
  description: f.description.trim() || null,
  imageUrl: f.imageUrl.trim() || null,
  light: f.light || null,
  watering: f.watering || null,
  difficulty: f.difficulty || null,
  placement: f.placement || null,
  petSafe: f.petSafe === '' ? null : f.petSafe === 'true',
  active: f.active,
});

function OptionSelect({ id, text, value, options, onChange, emptyText = '— Sin especificar —' }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      <select id={id} className={input} value={value} onChange={onChange}>
        <option value="">{emptyText}</option>
        {Object.entries(options).map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();

  const categories = useFetch(() => adminApi.categories(), []);
  const product = useFetch(() => (isNew ? Promise.resolve(null) : adminApi.product(id)), [id]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setForm(product.data ? fromProduct(product.data) : EMPTY);
  }, [product.data]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('El archivo es demasiado grande (máximo 2 MB).');
      event.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const { url } = await adminApi.upload(file);
      setForm((f) => ({ ...f, imageUrl: url }));
      toast.success('Imagen subida');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return toast.error('El nombre es obligatorio.');
    if (!form.categoryId) return toast.error('Elige una categoría.');
    setSaving(true);
    try {
      if (isNew) {
        const created = await adminApi.createProduct(toPayload(form));
        toast.success('Producto creado. Ahora añade sus variantes.');
        navigate(`/admin/productos/${created.id}`, { replace: true });
      } else {
        await adminApi.updateProduct(id, toPayload(form));
        toast.success('Producto guardado');
        product.reload();
      }
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isNew && product.loading && !product.data) return <Spinner />;
  if (!isNew && product.error) return <ErrorBox error={product.error} onRetry={product.reload} />;

  return (
    <div className="space-y-6">
      <Link to="/admin/productos" className="text-sm text-emerald-700 hover:underline">
        ← Productos
      </Link>
      <h2 className="text-2xl font-bold">{isNew ? 'Nuevo producto' : `Editar: ${product.data?.name ?? ''}`}</h2>

      <form onSubmit={submit} className={`${card} space-y-5 p-6`} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={label}>Nombre *</label>
            <input id="name" className={input} value={form.name} onChange={set('name')} />
          </div>
          <div>
            <label htmlFor="category" className={label}>Categoría *</label>
            <select id="category" className={input} value={form.categoryId} onChange={set('categoryId')}>
              <option value="">— Elige una categoría —</option>
              {(categories.data || []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="sci" className={label}>Nombre científico</label>
          <input id="sci" className={input} value={form.scientificName} onChange={set('scientificName')} />
        </div>

        <div>
          <label htmlFor="desc" className={label}>Descripción</label>
          <textarea id="desc" rows={4} className={input} value={form.description} onChange={set('description')} />
        </div>

        <div>
          <label htmlFor="img" className={label}>Imagen</label>
          <div className="flex flex-wrap items-start gap-4">
            <ProductImage src={form.imageUrl} alt="Vista previa" className="h-24 w-24 rounded-lg border border-stone-200 object-cover" />
            <div className="min-w-0 flex-1 space-y-2 sm:min-w-64">
              <input id="img" className={input} placeholder="/uploads/products/imagen.jpg o https://..." value={form.imageUrl} onChange={set('imageUrl')} />
              <label className="inline-block cursor-pointer text-sm font-semibold text-emerald-700 hover:underline">
                {uploading ? 'Subiendo...' : 'o sube un archivo (JPG, PNG o WEBP, máx. 2 MB)'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} disabled={uploading} />
              </label>
            </div>
          </div>
        </div>

        <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <legend className="mb-2 text-sm font-semibold text-stone-800">Cuidados (solo para plantas y semillas)</legend>
          <OptionSelect id="light" text="Luz" value={form.light} options={LIGHT} onChange={set('light')} />
          <OptionSelect id="watering" text="Riego" value={form.watering} options={WATERING} onChange={set('watering')} />
          <OptionSelect id="difficulty" text="Dificultad" value={form.difficulty} options={DIFFICULTY} onChange={set('difficulty')} />
          <OptionSelect id="placement" text="Ubicación" value={form.placement} options={PLACEMENT} onChange={set('placement')} />
          <OptionSelect id="petSafe" text="Mascotas" value={form.petSafe} options={{ true: 'Segura para mascotas', false: 'No apta para mascotas' }} onChange={set('petSafe')} />
        </fieldset>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.active} onChange={set('active')} />
          Visible en la tienda
        </label>

        <button type="submit" className={btnPrimary} disabled={saving}>
          {saving ? 'Guardando...' : isNew ? 'Crear producto' : 'Guardar cambios'}
        </button>
      </form>

      {!isNew && product.data && (
        <VariantsEditor productId={product.data.id} variants={product.data.variants} onChanged={product.reload} />
      )}
    </div>
  );
}
