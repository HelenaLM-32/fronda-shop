import { useState } from 'react';
import { adminApi } from '../../api';
import { btnPrimary, btnSecondary, card, input } from '../../lib/ui';
import { toast } from '../../store/toastStore';

const toForm = (v) => ({
  sku: v?.sku ?? '',
  label: v?.label ?? '',
  price: v ? String(v.price) : '',
  stock: v ? String(v.stock) : '0',
  lowStockThreshold: v ? String(v.lowStockThreshold) : '5',
  active: v?.active ?? true,
});

function VariantRow({ productId, variant, onSaved }) {
  const isNew = !variant;
  const [form, setForm] = useState(toForm(variant));
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async () => {
    const price = Number(form.price);
    const stock = Number(form.stock);
    const threshold = Number(form.lowStockThreshold);
    if (!form.sku.trim() || !form.label.trim()) return toast.error('El SKU y el nombre del formato son obligatorios.');
    if (form.price === '' || Number.isNaN(price) || price < 0) return toast.error('Escribe un precio válido.');
    if (!Number.isInteger(stock) || stock < 0 || !Number.isInteger(threshold) || threshold < 0) {
      return toast.error('El stock y el umbral deben ser números enteros, 0 o más.');
    }

    const payload = { sku: form.sku.trim(), label: form.label.trim(), price, stock, lowStockThreshold: threshold, active: form.active };
    setBusy(true);
    try {
      if (isNew) {
        await adminApi.addVariant(productId, payload);
        setForm(toForm(null));
        toast.success('Variante añadida');
      } else {
        await adminApi.updateVariant(variant.id, payload);
        toast.success('Variante guardada');
      }
      onSaved();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <tr className={`border-b border-stone-100 ${!isNew && !variant.active ? 'bg-stone-50 opacity-70' : ''}`}>
      <td className="px-2 py-2"><input className={input} value={form.sku} onChange={set('sku')} aria-label="SKU" placeholder="SKU" /></td>
      <td className="px-2 py-2"><input className={input} value={form.label} onChange={set('label')} aria-label="Formato" placeholder="Maceta 12 cm" /></td>
      <td className="px-2 py-2"><input className={`${input} !w-24`} type="number" min="0" step="0.01" value={form.price} onChange={set('price')} aria-label="Precio" /></td>
      <td className="px-2 py-2"><input className={`${input} !w-20`} type="number" min="0" value={form.stock} onChange={set('stock')} aria-label="Stock" /></td>
      <td className="px-2 py-2"><input className={`${input} !w-20`} type="number" min="0" value={form.lowStockThreshold} onChange={set('lowStockThreshold')} aria-label="Umbral de stock bajo" /></td>
      <td className="px-2 py-2 text-center"><input type="checkbox" checked={form.active} onChange={set('active')} aria-label="Activa" /></td>
      <td className="px-2 py-2 text-right">
        <button className={isNew ? btnPrimary : btnSecondary} disabled={busy} onClick={save}>
          {isNew ? 'Añadir' : 'Guardar'}
        </button>
      </td>
    </tr>
  );
}

export default function VariantsEditor({ productId, variants, onChanged }) {
  return (
    <section className={`${card} p-5`}>
      <h2 className="text-lg font-bold">Variantes, precio y stock</h2>
      <p className="mb-3 text-sm text-stone-500">
        Lo que se compra de verdad: cada tamaño o formato tiene su propio precio y stock. Desmarca «Activa» para dejar de venderla.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="text-xs uppercase text-stone-500">
            <tr>
              <th className="px-2 py-2">SKU</th>
              <th className="px-2 py-2">Formato</th>
              <th className="px-2 py-2">Precio (€)</th>
              <th className="px-2 py-2">Stock</th>
              <th className="px-2 py-2">Umbral</th>
              <th className="px-2 py-2 text-center">Activa</th>
              <th className="px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {variants.map((v) => (
              <VariantRow key={`${v.id}-${v.stock}-${v.price}-${v.active}`} productId={productId} variant={v} onSaved={onChanged} />
            ))}
            <VariantRow key="new" productId={productId} variant={null} onSaved={onChanged} />
          </tbody>
        </table>
      </div>
    </section>
  );
}
