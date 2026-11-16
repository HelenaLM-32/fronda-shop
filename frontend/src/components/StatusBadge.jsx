import { ORDER_STATUS, STATUS_COLORS } from '../lib/care';

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_COLORS[status] || 'bg-stone-100'}`}>
      {ORDER_STATUS[status] || status}
    </span>
  );
}
