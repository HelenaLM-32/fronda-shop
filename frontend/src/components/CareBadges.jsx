import { DIFFICULTY, LIGHT, PLACEMENT, WATERING } from '../lib/care';

export function careItems(p) {
  const items = [];
  if (p.light) items.push(LIGHT[p.light]);
  if (p.watering) items.push(WATERING[p.watering]);
  if (p.difficulty) items.push(DIFFICULTY[p.difficulty]);
  if (p.placement) items.push(PLACEMENT[p.placement]);
  if (p.petSafe === true) items.push('Segura para mascotas');
  if (p.petSafe === false) items.push('No apta para mascotas');
  return items;
}

export default function CareBadges({ product, compact = false }) {
  const items = careItems(product);
  if (items.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${compact ? 'text-xs' : 'text-sm'}`}>
      {items.map((text) => (
        <li key={text} className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-900">
          {text}
        </li>
      ))}
    </ul>
  );
}
