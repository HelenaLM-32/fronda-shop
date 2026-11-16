import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import Layout from './components/Layout';
import { RequireAdmin, RequireAuth } from './components/RequireAuth';
import Spinner from './components/Spinner';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import { About, Contact, FAQ, Hours, Shipping } from './pages/InfoPages';

const Project = lazy(() => import('./pages/Project'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const ProductForm = lazy(() => import('./pages/admin/ProductForm'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));

export default function App() {
  const token = useAuthStore((s) => s.token);

  // El carrito se guarda en el servidor: cárgalo cuando el usuario inicia sesión y vacíalo cuando la cierra.
  useEffect(() => {
    if (token) useCartStore.getState().load().catch(() => {});
    else useCartStore.getState().reset();
  }, [token]);

  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="tienda" element={<Shop />} />
          <Route path="producto/:slug" element={<ProductDetail />} />
          <Route path="sobre-nosotros" element={<About />} />
          <Route path="proyecto" element={<Project />} />
          <Route path="contacto" element={<Contact />} />
          <Route path="horario" element={<Hours />} />
          <Route path="preguntas-frecuentes" element={<FAQ />} />
          <Route path="envios-devoluciones" element={<Shipping />} />
          <Route path="login" element={<Login />} />
          <Route path="registro" element={<Register />} />

          <Route element={<RequireAuth />}>
            <Route path="carrito" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="pedidos" element={<Orders />} />
            <Route path="pedidos/:id" element={<OrderDetail />} />
          </Route>

          <Route path="admin" element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="productos" element={<AdminProducts />} />
              <Route path="productos/nuevo" element={<ProductForm />} />
              <Route path="productos/:id" element={<ProductForm />} />
              <Route path="categorias" element={<AdminCategories />} />
              <Route path="pedidos" element={<AdminOrders />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
