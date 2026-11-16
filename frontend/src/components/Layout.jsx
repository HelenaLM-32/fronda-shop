import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { isAdmin, useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { container } from '../lib/ui';
import Toasts from './Toasts';

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const itemCount = useCartStore((s) => s.itemCount);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const search = (event) => {
    event.preventDefault();
    navigate(`/tienda${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
    setQuery('');
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium hover:text-emerald-700 ${isActive ? 'text-emerald-700' : 'text-stone-700'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className={`${container} flex flex-wrap items-center gap-x-6 gap-y-2 py-3`}>
        <Link to="/" className="order-1 flex shrink-0 items-center rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:order-none" aria-label="Fronda, inicio">
          <img src="/images/logo-fronda.png" alt="Fronda" className="h-11 w-[4.25rem] object-contain" />
        </Link>

        <nav className="order-3 flex w-full max-w-full items-center gap-5 overflow-x-auto py-1 lg:order-none lg:w-auto lg:overflow-visible lg:py-0" aria-label="Principal">
          <NavLink to="/tienda" className={linkClass}>
            Tienda
          </NavLink>
          <NavLink to="/sobre-nosotros" className={linkClass}>
            Sobre Fronda
          </NavLink>
          <NavLink to="/proyecto" className={linkClass}>
            Proyecto
          </NavLink>
        </nav>

        <form onSubmit={search} className="order-4 w-full lg:order-none lg:w-auto lg:flex-1 lg:max-w-sm" role="search">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar plantas, macetas..."
            aria-label="Buscar"
            className="w-full rounded-full border border-stone-300 bg-stone-50 px-4 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </form>

        <div className="order-2 ml-auto flex shrink-0 items-center gap-4 lg:order-none">
          <Link to="/carrito" className="relative text-sm font-medium text-stone-700 hover:text-emerald-700" aria-label="Carrito">
            Carrito
            {itemCount > 0 && (
              <span className="absolute -right-4 -top-2 rounded-full bg-emerald-700 px-1.5 text-xs font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="rounded-full border border-stone-300 px-3 py-1 text-sm font-medium hover:bg-stone-100"
                aria-expanded={menuOpen}
              >
                {user.name.split(' ')[0]} ▾
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-stone-200 bg-white py-1 text-sm shadow-lg">
                  <Link to="/pedidos" className="block px-4 py-2 hover:bg-stone-100">
                    Mis pedidos
                  </Link>
                  {isAdmin(user) && (
                    <Link to="/admin" className="block px-4 py-2 hover:bg-stone-100">
                      Panel de administración
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                    className="block w-full px-4 py-2 text-left hover:bg-stone-100"
                  >
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className={`${container} grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4`}>
        <div>
          <Link to="/" className="inline-flex rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700" aria-label="Fronda, inicio">
            <img src="/images/logo-fronda.png" alt="Fronda" className="h-16 w-24 object-contain" />
          </Link>
          <p className="mt-2 text-sm leading-relaxed text-stone-500">
            Un rincón de plantas y jardinería para dar más vida a tus espacios.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-stone-800">Descubre</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            <li><Link to="/tienda" className="hover:text-emerald-700">Tienda</Link></li>
            <li><Link to="/sobre-nosotros" className="hover:text-emerald-700">Sobre Fronda</Link></li>
            <li><Link to="/proyecto" className="hover:text-emerald-700">Caso de estudio</Link></li>
            <li><Link to="/preguntas-frecuentes" className="hover:text-emerald-700">Preguntas frecuentes</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold text-stone-800">Información</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            <li><Link to="/contacto" className="hover:text-emerald-700">Contacto</Link></li>
            <li><Link to="/horario" className="hover:text-emerald-700">Horario</Link></li>
            <li><Link to="/envios-devoluciones" className="hover:text-emerald-700">Envíos</Link></li>
          </ul>
        </div>
        <div className="text-sm text-stone-500">
          <h2 className="font-bold text-stone-800">Demo de portfolio</h2>
          <p className="mt-3 leading-relaxed">Los pedidos no son reales, no se realizan envíos y no se cobra nada.</p>
        </div>
      </div>
      <div className="border-t border-stone-100 py-4">
        <p className={`${container} text-xs text-stone-400`}>
          © {new Date().getFullYear()} Helena López · Proyecto conceptual de branding y diseño web.
        </p>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toasts />
    </div>
  );
}
