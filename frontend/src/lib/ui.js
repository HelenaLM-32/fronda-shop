// Clases de Tailwind compartidas para que todos los formularios y botones tengan el mismo aspecto.
export const input =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200';
export const label = 'mb-1 block text-sm font-medium text-stone-700';
const btn =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50';
export const btnPrimary = `${btn} bg-emerald-700 text-white hover:bg-emerald-800`;
export const btnSecondary = `${btn} border border-stone-300 bg-white text-stone-700 hover:bg-stone-100`;
export const btnDanger = `${btn} border border-red-200 bg-white text-red-700 hover:bg-red-50`;
export const card = 'rounded-xl border border-stone-200 bg-white shadow-sm';
export const container = 'mx-auto w-full max-w-6xl px-4';
