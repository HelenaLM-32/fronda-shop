# Fronda 🌿

Tienda de plantas en línea de pila completa: plantas de interior y exterior, semillas, macetas, herramientas y sustrato.
Los clientes pueden explorar un catálogo filtrado por sus necesidades de cuidado, guardar productos en el carrito,
hacer pedidos y consultar su estado. El equipo administrador gestiona el catálogo, las existencias y los pedidos
desde un panel integrado.

> *Fronda* es el conjunto de hojas de una planta, especialmente de un helecho o una palmera.

<!-- Añade capturas en docs/screenshots/ y enlázalas aquí. Por ejemplo:
![Catálogo](docs/screenshots/catalog.png) -->

## Funcionalidades

**Clientes**
- Crear una cuenta e iniciar sesión con email y contraseña o **con Google**
- Catálogo con búsqueda, paginación, ordenación y filtros: categoría, luz, riego, dificultad, interior/exterior,
  **seguridad para mascotas**, intervalo de precios y disponibilidad
- Ficha de producto con variantes (tamaño de maceta, bolsa, etc.), cada una con su precio y existencias
- Carrito guardado en la base de datos y disponible en todos los dispositivos
- Pago del pedido con **control de existencias**: el pedido se completa entero o no modifica nada
- Tarifa fija de envío de **3,99 € por pedido**, incluida en el total y visible antes de confirmar
- Historial, detalle y cancelación de pedidos mientras sigan pendientes
- Páginas informativas de la tienda, preguntas frecuentes, contacto, horario y envíos. Los datos de
  contacto y la búsqueda de Google Maps son ilustrativos porque se trata de una demostración

**Panel de administración**
- Panel principal con **avisos de pocas existencias** (editables directamente) y pedidos pendientes
- Gestión de productos con atributos de cuidado, subida de imágenes o URL y edición de variantes, precios y existencias
- Gestión de categorías
- Gestión de pedidos con un flujo de estados controlado (pendiente → preparado → enviado → entregado; se puede cancelar
  antes del envío) que repone las existencias al cancelar

## Tecnologías

| Capa | Tecnología |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Data JPA (Hibernate), Spring Security, Bean Validation |
| Autenticación | JWT sin estado, roles `USER` / `ADMIN`, inicio de sesión con Google (el servidor verifica el token de ID) |
| Base de datos | PostgreSQL 16 |
| Frontend | React 19, Vite, React Router, Zustand, Tailwind CSS 4 |
| Pruebas | JUnit 5 + Mockito (backend), Vitest + Testing Library (frontend) |
| DevOps | Docker + Docker Compose, GitHub Actions CI, Swagger / OpenAPI |
| Despliegue | Vercel (frontend) · Render (backend) · Neon (PostgreSQL); configuración paso a paso durante el despliegue |

## Arquitectura

```mermaid
flowchart LR
    B[Navegador<br/>React SPA] -- "REST + JWT" --> API[API Spring Boot]
    B -- "Inicio de sesión con Google" --> G[Google Identity]
    API -- "verifica el token de ID<br/>(claves públicas de Google)" --> G
    API -- JPA --> DB[(PostgreSQL)]
```

El backend está organizado **por funcionalidad** (`auth`, `catalog`, `cart`, `orders`, `storage`, `security`), y cada una
incluye capas de controlador → servicio → repositorio → entidad/DTO. Los controladores son ligeros, las reglas de negocio
se implementan en los servicios y están cubiertas por pruebas unitarias.

## Modelo de datos

```mermaid
erDiagram
    USERS ||--o{ ORDERS : realiza
    USERS ||--o{ CART_ITEMS : tiene
    CATEGORIES ||--o{ PRODUCTS : agrupa
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "se vende como"
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "está en"
    ORDERS ||--|{ ORDER_ITEMS : contiene
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "se compra como"
```

Catálogo de ejemplo: **49 productos y 73 variantes** en 6 categorías (plantas de interior, plantas de exterior,
semillas, macetas, herramientas y accesorios, sustratos y fertilizantes).

Los productos de ejemplo no incluyen fotos. Puedes añadirlas desde el panel de administración; mientras tanto, la tienda
muestra la imagen de sustitución.

## Ejecución local

Se necesita Docker Desktop. Copia primero el archivo de variables de entorno y cambia las contraseñas y secretos:

```bash
cp .env.example .env
```

### Opción A: todo en Docker

```bash
docker compose --profile app up --build
```

- Tienda: http://localhost:5173
- Documentación de la API (Swagger): http://localhost:8080/swagger-ui.html
- Administración: inicia sesión con `APP_ADMIN_EMAIL` / `APP_ADMIN_PASSWORD` definidos en `.env`
- Las imágenes que se suben desde el panel se guardan en `uploads/products/`.

### Opción B: modo de desarrollo (recarga en caliente)

Se necesita Java 21 y Node 20 o posterior (se recomienda Node 22).

```bash
docker compose up -d                        # solo la base de datos

mkdir -p uploads/products
cd backend && ./mvnw spring-boot:run        # API en :8080 (lee el archivo .env de la raíz)

cd frontend && npm install && npm run dev   # tienda en :5173 (usa un proxy de /api hacia :8080)
```

Para borrar la base de datos y volver a cargar los datos de ejemplo: `docker compose down -v`. Esto también elimina el
volumen `fronda-uploads` y las imágenes subidas desde el panel.

## Pruebas

```bash
cd backend  && ./mvnw test      # 49 pruebas
cd frontend && npm test         # 50 pruebas
```

- **Backend:** pruebas unitarias de las reglas de negocio: creación de pedidos, descuento y reposición de existencias,
  capturas de precios, transiciones de estado, límites del carrito, gestión de JWT y vinculación de cuentas de Google.
  Las dependencias se simulan, así que no hace falta una base de datos.
- **Frontend:** pruebas de componentes y flujos con una API simulada: filtros, añadir al carrito, inicio de sesión,
  pago del pedido (incluido el caso de falta de existencias) y acciones administrativas.
- **Envío:** tarifa fija de 3,99 € por pedido, calculada y validada en el backend.

## Resumen de la API

Documentación interactiva en `/swagger-ui.html`. Los errores siempre tienen el mismo formato:
`{ status, error, code, details, fieldErrors }`. `code` es un identificador estable para que el frontend muestre el
mensaje localizado; `details` y `fieldErrors` aportan datos estructurados adicionales cuando hacen falta.

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/google` | Público |
| GET | `/api/auth/me` | Con sesión iniciada |
| GET | `/api/categories`, `/api/products`, `/api/products/{slug}` | Público |
| GET · POST · PATCH · DELETE | `/api/cart`, `/api/cart/items`, `/api/cart/items/{variantId}` | Con sesión iniciada |
| POST · GET | `/api/orders`, `/api/orders/{id}` | Con sesión iniciada (pedidos propios) |
| POST | `/api/orders/{id}/cancel` | Con sesión iniciada (pedidos propios pendientes) |
| * | `/api/admin/categories`, `/api/admin/products`, `/api/admin/variants`, `/api/admin/stock/low` | Administración |
| GET · PATCH | `/api/admin/orders`, `/api/admin/orders/{id}/status` | Administración |
| POST | `/api/admin/uploads` | Administración (solo desarrollo) |

Filtros de `GET /api/products`: `category`, `q`, `light`, `watering`, `difficulty`, `placement`, `petSafe`,
`minPrice`, `maxPrice`, `inStock`, `sort` (`name_desc`, `newest`), `page`, `size`.

## Decisiones de diseño importantes

**Las existencias nunca pueden ser negativas.** Al crear un pedido, se bloquean las variantes afectadas
(`SELECT ... FOR UPDATE`, ordenadas por identificador para evitar interbloqueos), se comprueba y descuenta el stock y
se guarda el pedido en **una transacción**. Si dos clientes intentan comprar la última planta a la vez, se procesan uno
después del otro. Una restricción `CHECK (stock >= 0)` en la base de datos es la última defensa.

**La cancelación repone las existencias una sola vez.** Los cambios de estado de pedidos, tanto de clientes como de
administradores, bloquean la fila del pedido antes de comprobar su estado actual. Así, solicitudes concurrentes no
pueden devolver el mismo stock dos veces.

**El precio y las existencias pertenecen a la variante**, no al producto: una monstera se vende en macetas de 12 o 19 cm,
cada una con su propio precio y stock.

**Los pedidos guardan una copia** del precio unitario, el nombre del producto y la etiqueta de la variante para que un
pedido antiguo no cambie cuando se modifica el catálogo.

**Los productos no se eliminan**, solo se ocultan, porque pueden estar referenciados por pedidos antiguos.

**El envío tiene una tarifa fija de 3,99 € por pedido.** El backend añade este coste al total y lo devuelve separado
para mostrar el desglose en el carrito, el checkout y el detalle del pedido.

**Seguridad**
- Las contraseñas se cifran con BCrypt y la API nunca las devuelve.
- JWT sin estado en la cabecera `Authorization` (no se usan cookies, por lo que la protección CSRF se desactiva a propósito).
- Todas las cuentas nuevas tienen el rol `USER`. El administrador se crea al iniciar la aplicación a partir de variables
  de entorno; **no existe una ruta para crear administradores**.
- El inicio de sesión devuelve el mismo error si el email no existe o la contraseña es incorrecta, para evitar enumerar emails.
- Los pedidos de otras personas responden con `404`, no con `403`, para impedir que se prueben identificadores.
- Los tokens de Google se validan para comprobar la firma, caducidad, emisor **y audiencia** (deben haberse emitido para
  esta aplicación); también se verifica el email de Google.
- **Vinculación de cuentas:** no se verifican los emails al registrarse con contraseña, así que alguien podría usar el
  email de otra persona. Cuando su titular inicia sesión con Google, las cuentas se vinculan y se descarta la contraseña
  anterior para que solo el titular real conserve el acceso.
- Los secretos (clave JWT y credenciales de la base de datos) se obtienen de variables de entorno, nunca del código.

**Los filtros se construyen dinámicamente** con JPA Specifications (incluidas subconsultas para precio y existencias).
Las variantes de toda una página se cargan en una única consulta adicional, en lugar de hacer una por producto.

## Estructura del proyecto

```
fronda-shop/
├── backend/          API Spring Boot (organizada por funcionalidad)
├── frontend/         Aplicación React (Vite)
├── persistence/      Esquema PostgreSQL y datos de ejemplo
├── uploads/          Imágenes subidas desde el panel (solo desarrollo local)
├── docker-compose.yml
├── render.yaml       Configuración de despliegue del backend en Render
└── .github/workflows/ci.yml
```

## Limitaciones conocidas y próximos pasos

- No hay integración de pagos: se guardan los pedidos, pero no se realiza ningún cobro.
- No se verifican los emails al registrarse y no hay recuperación de contraseña (haría falta un servicio de correo).
- La subida de imágenes desde el panel solo funciona en local; en producción las imágenes deben ser archivos estáticos o
  URL externas (una implementación de `FileStorageService` con almacenamiento en la nube resolvería esta limitación).
- Las pruebas de integración con una base de datos real (Testcontainers) complementarían las pruebas unitarias.
- El plan gratuito de alojamiento suspende el backend tras un periodo sin tráfico, por lo que la primera solicitud puede
  tardar.
