import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useAuthStore } from '../store/authStore';
import { cartWith, categories, emptyCart, fakeApi, monstera, monsteraDetail, page, renderApp, user } from './helpers';

const catalogRoutes = {
  'GET /api/categories': () => categories,
  'GET /api/products': () => page([monstera]),
  'GET /api/products/monstera': () => monsteraDetail,
};

describe('catalog', () => {
  it('home highlights the shop, new products, and plant discovery links', async () => {
    fakeApi(catalogRoutes);
    renderApp('/');
    expect(await screen.findByRole('heading', { name: /Encuentra tu próxima planta favorita/ })).toBeInTheDocument();
    expect(document.querySelector('img[src="/images/vivero-home.jpg"]')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explorar la tienda/ })).toHaveAttribute('href', '/tienda');
    expect(screen.getByRole('link', { name: /Tengo poca luz/ })).toHaveAttribute('href', '/tienda?light=LOW');
    expect(screen.getByRole('link', { name: /Vivo con mascotas/ })).toHaveAttribute('href', '/tienda?petSafe=true');
    expect(screen.getByRole('heading', { name: 'Recién llegadas' })).toBeInTheDocument();
    expect((await screen.findAllByText('Monstera')).length).toBeGreaterThan(0);
  });

  it('shop lists products and sends the chosen filter to the API', async () => {
    const calls = fakeApi(catalogRoutes);
    renderApp('/tienda');
    expect(await screen.findByText('1 producto')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Luz'), 'LOW');

    await waitFor(() => {
      const last = calls.filter((c) => c.path === '/api/products').at(-1);
      expect(last.query).toContain('light=LOW');
    });
  });

  it('shop reads filters from the URL', async () => {
    const calls = fakeApi(catalogRoutes);
    renderApp('/tienda?petSafe=true&category=semillas');
    await screen.findByText('1 producto');
    const query = calls.find((c) => c.path === '/api/products').query;
    expect(query).toContain('petSafe=true');
    expect(query).toContain('category=semillas');
  });

  it('shop shows an empty state', async () => {
    fakeApi({ ...catalogRoutes, 'GET /api/products': () => page([]) });
    renderApp('/tienda');
    expect(await screen.findByText('No hay productos con esos filtros')).toBeInTheDocument();
  });
});

describe('information pages', () => {
  it('shows the Fronda case study and links to the shop', async () => {
    fakeApi({});
    renderApp('/proyecto');
    expect(await screen.findByRole('heading', { name: /De una pasión por lo verde a una experiencia/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Calma natural. Uso sencillo./ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Tres capas. Un flujo completo./ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Reglas que protegen los datos./ })).toBeInTheDocument();
    expect(screen.getByText(/docker compose --profile app up --build/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir Swagger UI' })).toHaveAttribute('href', 'http://localhost:8080/swagger-ui.html');
    expect(screen.getByRole('link', { name: 'Probar la tienda' })).toHaveAttribute('href', '/tienda');
    expect(screen.getByText(/React · Java · Spring Boot · PostgreSQL · Docker/)).toBeInTheDocument();
    expect(screen.getByText(/© 2026 Helena López · Proyecto conceptual de branding y diseño web/)).toBeInTheDocument();
  });

  it('shows the about page and links to the shop', async () => {
    fakeApi({});
    renderApp('/sobre-nosotros');
    expect(await screen.findByRole('heading', { name: 'Sobre Fronda' })).toBeInTheDocument();
    expect(screen.getAllByText(/los pedidos no son reales/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Descubrir la tienda' })).toHaveAttribute('href', '/tienda');
  });

  it('clearly marks contact and hours as demo information', async () => {
    fakeApi({});
    renderApp('/contacto');
    expect(await screen.findByText('hola@fronda.example')).toBeInTheDocument();
    expect(screen.getByText(/son ficticios y no reciben mensajes/i)).toBeInTheDocument();
    expect(screen.getByText(/no señala la ubicación de una tienda Fronda/i)).toBeInTheDocument();
    expect(screen.getByTitle(/Mapa de Barcelona, ubicación ilustrativa/i)).toHaveAttribute('loading', 'lazy');
    expect(screen.getByRole('link', { name: 'Abrir la búsqueda en Google Maps' })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=viveros%20en%20Barcelona',
    );
  });

  it('shows the sample opening hours with a clear disclaimer', async () => {
    fakeApi({});
    renderApp('/horario');
    expect(await screen.findByText(/Horario ficticio de la demo/i)).toBeInTheDocument();
  });

  it('makes shipping information discoverable from the FAQ footer', async () => {
    fakeApi({});
    renderApp('/preguntas-frecuentes');
    expect(await screen.findByRole('heading', { name: 'Preguntas frecuentes' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Envíos' })).toHaveAttribute('href', '/envios-devoluciones');
  });

  it('explains the demo shipping cost without offering returns', async () => {
    fakeApi({});
    renderApp('/envios-devoluciones');
    expect(await screen.findByRole('heading', { level: 1, name: 'Envíos' })).toBeInTheDocument();
    expect(screen.getByText(/tarifa fija de envío de 3,99 €/i)).toBeInTheDocument();
    expect(screen.queryByText(/devoluciones|cambios/i)).not.toBeInTheDocument();
  });
});

describe('product page', () => {
  it('sends a visitor to the login page when they try to buy', async () => {
    fakeApi(catalogRoutes);
    renderApp('/producto/monstera');
    expect(await screen.findByText('Luz brillante indirecta')).not.toHaveAttribute('aria-hidden');
    await userEvent.click(await screen.findByRole('button', { name: /Añadir al carrito/ }));
    expect(await screen.findByRole('heading', { name: 'Entrar en Fronda' })).toBeInTheDocument();
  });

  it('adds the selected variant and quantity to the cart', async () => {
    useAuthStore.setState({ token: 't', user });
    const calls = fakeApi({
      ...catalogRoutes,
      'GET /api/cart': () => emptyCart,
      'POST /api/cart/items': () => cartWith(2),
    });
    renderApp('/producto/monstera');
    await screen.findByRole('heading', { name: 'Monstera' });

    await userEvent.selectOptions(screen.getByLabelText('Cantidad'), '2');
    await userEvent.click(screen.getByRole('button', { name: /Añadir al carrito/ }));

    await waitFor(() => {
      const post = calls.find((c) => c.method === 'POST' && c.path === '/api/cart/items');
      expect(post.body).toEqual({ variantId: 11, quantity: 2 });
      expect(post.headers.Authorization).toBe('Bearer t');
    });
    expect(await screen.findByText('Monstera añadida al carrito')).toBeInTheDocument();
  });

  it('disables the button for an out-of-stock variant', async () => {
    useAuthStore.setState({ token: 't', user });
    fakeApi({ ...catalogRoutes, 'GET /api/cart': () => emptyCart });
    renderApp('/producto/monstera');
    await screen.findByRole('heading', { name: 'Monstera' });

    await userEvent.click(screen.getByRole('button', { name: /Maceta 19 cm/ }));

    expect(screen.getByRole('button', { name: 'Agotado' })).toBeDisabled();
  });

  it('shows a friendly page when the product does not exist', async () => {
    fakeApi({ ...catalogRoutes, 'GET /api/products/nope': () => ({ status: 404, data: { code: 'PRODUCT_NOT_FOUND' } }) });
    renderApp('/producto/nope');
    expect(await screen.findByText('No hemos encontrado ese producto')).toBeInTheDocument();
  });
});

describe('login', () => {
  it('logs in, stores the session and goes home', async () => {
    fakeApi({
      ...catalogRoutes,
      'POST /api/auth/login': (_url, body) =>
        body.password === 'password123'
          ? { token: 'jwt', user }
          : { status: 401, data: { code: 'INVALID_CREDENTIALS' } },
    });
    renderApp('/login');

    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: /Encuentra tu próxima planta favorita/ })).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBe('jwt');
  });

  it('shows the error in Spanish when the password is wrong', async () => {
    fakeApi({ 'POST /api/auth/login': () => ({ status: 401, data: { code: 'INVALID_CREDENTIALS' } }) });
    renderApp('/login');

    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos.');
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('does not redirect to an external address given in ?next', async () => {
    fakeApi({ ...catalogRoutes, 'POST /api/auth/login': () => ({ token: 'jwt', user }) });
    renderApp('/login?next=//evil.example.com');

    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: /Encuentra tu próxima planta favorita/ })).toBeInTheDocument();
  });

  it('register validates the password length before calling the API', async () => {
    const calls = fakeApi({});
    renderApp('/registro');

    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana');
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('al menos 8 caracteres');
    expect(calls).toHaveLength(0);
  });
});

describe('protected pages', () => {
  it('redirects a visitor to login when opening the cart', async () => {
    fakeApi({});
    renderApp('/carrito');
    expect(await screen.findByRole('heading', { name: 'Entrar en Fronda' })).toBeInTheDocument();
  });
});
