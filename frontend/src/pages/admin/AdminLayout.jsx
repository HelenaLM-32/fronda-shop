import { NavLink, Outlet } from 'react-router-dom';
import { container } from '../../lib/ui';

const TABS = [
  ['/admin', 'Resumen', true],
  ['/admin/productos', 'Productos', false],
  ['/admin/categorias', 'Categorías', false],
  ['/admin/pedidos', 'Pedidos', false],
];

export default function AdminLayout() {
  return (
    <div className={`${container} py-8`}>
      <h1 className="text-3xl font-bold text-stone-900">Panel de administración</h1>
      <nav className="mt-5 flex gap-1 overflow-x-auto border-b border-stone-200" aria-label="Administración">
        {TABS.map(([to, text, end]) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold ${
                isActive ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-stone-500 hover:text-stone-800'
              }`
            }
          >
            {text}
          </NavLink>
        ))}
      </nav>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}
