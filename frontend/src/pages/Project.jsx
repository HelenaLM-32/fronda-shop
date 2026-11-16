import { Link } from 'react-router-dom';
import ProductImage from '../components/ProductImage';
import { PLACEHOLDER } from '../lib/images';
import { btnPrimary, container } from '../lib/ui';

const gallery = [
  { name: 'Monstera', category: 'Verde tropical' },
  { name: 'Ficus lyrata', category: 'Luz y espacio' },
  { name: 'Pothos', category: 'Fácil de cuidar' },
];

const projectFacts = [
  ['TIPO', 'Tienda botánica conceptual'],
  ['DISCIPLINAS', 'Branding · UX/UI · Desarrollo web'],
  ['TECNOLOGÍA', 'React · Java · Spring Boot · PostgreSQL · Docker'],
];

export default function Project() {
  return (
    <div>
      <header className="relative isolate overflow-hidden bg-stone-950 text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-stone-950 via-stone-950/85 to-emerald-950/35" />
        <div className={`${container} flex min-h-[72vh] flex-col justify-center py-16 sm:py-24`}>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-200 sm:text-sm">
            Caso de estudio <span className="px-2 text-white/50">/</span> Fronda
          </p>
          <h1 className="mt-8 max-w-5xl text-3xl font-black uppercase leading-[0.92] tracking-tight sm:text-6xl lg:text-8xl">
            De una pasión
            <br />
            por lo verde a
            <br />
            una experiencia.
          </h1>
          <div className="mt-8 flex max-w-4xl flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <p className="max-w-2xl text-base leading-relaxed text-stone-100 sm:text-lg">
              El concepto detrás de una tienda de plantas: una identidad natural y una experiencia digital que ayuda
              a descubrir, elegir y cuidar cada especie.
            </p>
            <a href="#punto-de-partida" className="shrink-0 text-sm font-bold uppercase tracking-wider text-emerald-200 hover:text-white">
              Recorrer el proyecto <span aria-hidden="true">↓</span>
            </a>
          </div>
          <dl className="mt-12 grid gap-5 border-t border-white/25 pt-5 sm:grid-cols-3 sm:gap-8">
            {projectFacts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-bold uppercase tracking-widest text-emerald-200">{label}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-white">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-stone-300">
            Proyecto conceptual · La tienda y sus pedidos son una demostración
          </p>
        </div>
      </header>

      <section id="punto-de-partida" className="bg-stone-100 py-16 sm:py-24">
        <div className={`${container} grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-16`}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-700">
            <span className="mr-3 text-emerald-700">01</span> El punto de partida
          </p>
          <div>
            <h2 className="max-w-3xl text-3xl font-black uppercase leading-tight tracking-tight text-stone-950 sm:text-4xl lg:text-6xl">
              Una tienda para hacer espacio a lo natural.
            </h2>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-stone-700">
              Elegir una planta puede ser difícil cuando no sabes cuánta luz necesita o cuánto hay que regarla.
              Fronda parte de esa necesidad y organiza un catálogo de plantas, macetas y accesorios con información
              práctica para tomar una decisión con confianza.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-emerald-950 py-16 text-white sm:py-24">
        <div className={`${container}`}>
          <div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-16">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-100">
              <span className="mr-3 text-lime-300">02</span> El lenguaje visual
            </p>
            <div className="grid gap-8 md:grid-cols-2 md:items-end">
              <div>
                <h2 className="text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                  Calma natural. Uso sencillo.
                </h2>
                <p className="mt-6 text-sm leading-relaxed text-emerald-50 sm:text-base">
                  Verdes botánicos, tonos cálidos y espacios limpios construyen una identidad serena. La jerarquía
                  tipográfica y los mensajes directos mantienen la tienda fácil de recorrer.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3" aria-label="Paleta de color de Fronda">
                {[
                  ['#065F46', 'Verde botánico', 'bg-emerald-800'],
                  ['#FAFAF9', 'Blanco cálido', 'bg-stone-50'],
                  ['#78716C', 'Tierra suave', 'bg-stone-500'],
                ].map(([hex, name, color]) => (
                  <div key={hex}>
                    <div className={`h-24 rounded-xl border border-white/15 ${color} sm:h-32`} />
                    <p className="mt-3 text-[0.65rem] font-bold uppercase tracking-wider text-emerald-100">{name}</p>
                    <p className="mt-1 text-xs text-white/70">{hex}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-stone-950 py-16 text-white sm:py-24" aria-labelledby="catalog-title">
        <div className={container}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">
            <span className="mr-3 text-lime-300">03</span> El catálogo
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_0.7fr] sm:items-end">
            <h2 id="catalog-title" className="text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Cada planta, una nueva historia.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-stone-300 sm:justify-self-end">
              Una selección de especies y productos acompaña la experiencia, con filtros por luz, riego, dificultad
              y convivencia con mascotas.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {gallery.map(({ name, category }, index) => (
              <figure key={name} className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                <ProductImage
                  src={PLACEHOLDER}
                  alt={name}
                  className="aspect-[4/3] w-full object-cover transition duration-500 hover:scale-105"
                />
                <figcaption className="flex items-center justify-between gap-3 px-4 py-4">
                  <span className="font-semibold">{name}</span>
                  <span className="text-xs text-stone-300">{String(index + 1).padStart(2, '0')} / {category}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-stone-100 py-16 sm:py-24" aria-labelledby="experience-title">
        <div className={`${container} grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-16`}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-700">
            <span className="mr-3 text-emerald-700">04</span> La experiencia digital
          </p>
          <div>
            <h2 id="experience-title" className="text-3xl font-black uppercase leading-tight tracking-tight text-stone-950 sm:text-5xl lg:text-6xl">
              Del descubrimiento al cuidado.
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="font-bold text-stone-900">Encuentra tu planta</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Búsqueda, categorías y filtros ayudan a explorar el catálogo según las condiciones de cada hogar.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-stone-900">Todo lo que necesitas saber</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Las fichas reúnen formatos, disponibilidad y cuidados para que la información importante esté a mano.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-stone-900">Una tienda adaptable</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Diseño responsive para recorrer Fronda cómodamente desde el móvil, la tablet o el ordenador.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-stone-900">Gestión de catálogo</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Un panel de administración permite gestionar productos, variantes, imágenes y stock.
                </p>
              </div>
            </div>
            <p className="mt-8 border-l-2 border-emerald-700 pl-4 text-sm leading-relaxed text-stone-600">
              Fronda es un proyecto conceptual. El flujo de compra sirve como demostración y no procesa pagos ni envía productos.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/tienda" className={btnPrimary}>Probar la tienda</Link>
              <Link to="/" className="inline-flex items-center justify-center rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-white">
                Volver al inicio
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24" aria-labelledby="architecture-title">
        <div className={container}>
          <div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-16">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-700">
              <span className="mr-3 text-emerald-700">05</span> Arquitectura
            </p>
            <div>
              <h2 id="architecture-title" className="text-3xl font-black uppercase leading-tight tracking-tight text-stone-950 sm:text-5xl lg:text-6xl">
                Tres capas. Un flujo completo.
              </h2>
              <p className="mt-5 max-w-3xl leading-relaxed text-stone-600">
                El navegador consume una API REST; el backend aplica las reglas del negocio y persiste los datos en
                PostgreSQL. En Docker Compose, frontend, API y base de datos se ejecutan como servicios separados.
              </p>
              <ol className="mt-8 grid gap-3 md:grid-cols-3">
                {[
                  {
                    number: '01',
                    title: 'Frontend',
                    stack: 'React 19 · Vite · Tailwind CSS',
                    detail: 'Rutas con React Router, estado de sesión y carrito con Zustand, y llamadas HTTP a la API.',
                  },
                  {
                    number: '02',
                    title: 'Backend',
                    stack: 'Java 21 · Spring Boot 4',
                    detail: 'API REST organizada por funcionalidades: autenticación, catálogo, carrito, pedidos y administración.',
                  },
                  {
                    number: '03',
                    title: 'Persistencia',
                    stack: 'PostgreSQL 16 · Spring Data JPA',
                    detail: 'Relaciones de usuarios, productos y variantes, carritos y pedidos persistidos.',
                  },
                ].map((layer) => (
                  <li key={layer.number} className="rounded-xl border border-stone-200 bg-stone-50 p-5">
                    <p className="text-xs font-bold tracking-widest text-emerald-700">{layer.number}</p>
                    <h3 className="mt-3 text-lg font-bold text-stone-900">{layer.title}</h3>
                    <p className="mt-1 text-xs font-semibold text-stone-700">{layer.stack}</p>
                    <p className="mt-3 text-sm leading-relaxed text-stone-600">{layer.detail}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-sm leading-relaxed text-stone-600">
                Las peticiones del cliente se centralizan en una capa de API; los controladores delegan las reglas a
                servicios, y estos a repositorios JPA. Los DTO separan los datos públicos de las entidades internas.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-stone-950 py-16 text-white sm:py-24" aria-labelledby="engineering-title">
        <div className={`${container} grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-16`}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-100">
            <span className="mr-3 text-lime-300">06</span> Decisiones técnicas
          </p>
          <div>
            <h2 id="engineering-title" className="text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Reglas que protegen los datos.
            </h2>
            <div className="mt-8 space-y-7">
              <article className="border-t border-white/15 pt-5">
                <h3 className="font-bold">Compra transaccional y control de stock</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-300">
                  Al crear un pedido, el backend bloquea las variantes implicadas, comprueba el stock y lo descuenta
                  dentro de una transacción. Si una línea no está disponible, se revierte la operación completa.
                  Las cancelaciones bloquean el pedido para evitar restaurar existencias más de una vez.
                </p>
              </article>
              <article className="border-t border-white/15 pt-5">
                <h3 className="font-bold">Variantes e historial consistente</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-300">
                  Precio y stock pertenecen a cada formato vendible. El pedido guarda copias del nombre, formato y
                  precio al comprar, de modo que cambios posteriores en el catálogo no alteran su historial.
                  Los productos se pueden desactivar para conservar las referencias de pedidos anteriores.
                </p>
              </article>
              <article className="border-t border-white/15 pt-5">
                <h3 className="font-bold">Autenticación y permisos</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-300">
                  La API usa JWT sin sesión de servidor, contraseñas BCrypt y roles de usuario y administrador.
                  La administración está protegida por rol; los tokens de Google, cuando se configura el acceso,
                  se verifican en el backend.
                </p>
              </article>
              <article className="border-t border-white/15 pt-5">
                <h3 className="font-bold">Imágenes con almacenamiento explícito</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-300">
                  En Docker, las imágenes del catálogo y las cargas del panel se sirven desde el volumen persistente
                  de uploads. La subida acepta formatos de imagen permitidos y genera nombres de archivo propios.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-stone-100 py-16 sm:py-24" aria-labelledby="quality-title">
        <div className={`${container} grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-16`}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-700">
            <span className="mr-3 text-emerald-700">07</span> Calidad y ejecución
          </p>
          <div>
            <h2 id="quality-title" className="text-3xl font-black uppercase leading-tight tracking-tight text-stone-950 sm:text-5xl lg:text-6xl">
              Construido para probarse y ejecutarse.
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <article className="rounded-xl border border-stone-200 bg-white p-5">
                <h3 className="font-bold text-stone-900">Pruebas automatizadas</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  JUnit y Mockito cubren reglas del backend; Vitest y Testing Library verifican componentes y flujos
                  del frontend, incluidos filtros, acceso, compra y administración.
                </p>
              </article>
              <article className="rounded-xl border border-stone-200 bg-white p-5">
                <h3 className="font-bold text-stone-900">API documentada</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  OpenAPI y Swagger UI permiten consultar y probar los endpoints durante el desarrollo.
                </p>
                <a
                  href="http://localhost:8080/swagger-ui.html"
                  className="mt-3 inline-flex text-sm font-semibold text-emerald-800 underline-offset-4 hover:underline"
                >
                  Abrir Swagger UI
                </a>
              </article>
            </div>
            <div className="mt-8 rounded-xl bg-stone-900 p-5 text-white sm:p-7">
              <h3 className="font-bold">Arranque local con Docker</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-300">
                Con Docker Desktop iniciado y el archivo de entorno configurado, este comando levanta la base de datos,
                la API y el frontend:
              </p>
              <code className="mt-4 block overflow-x-auto rounded-lg bg-black/40 px-4 py-3 text-sm text-emerald-200">
                docker compose --profile app up --build
              </code>
              <p className="mt-3 text-xs leading-relaxed text-stone-400">
                Tienda: localhost:5173 · API y Swagger: localhost:8080 · PostgreSQL: localhost:5432
              </p>
            </div>
            <p className="mt-7 border-l-2 border-emerald-700 pl-4 text-sm leading-relaxed text-stone-600">
              Es un proyecto conceptual de portfolio: la experiencia de compra sirve para probar el flujo, pero no
              procesa pagos ni prepara envíos reales. El contacto, el horario y la referencia del mapa también son ilustrativos.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/tienda" className={btnPrimary}>Explorar la tienda</Link>
              <Link to="/" className="inline-flex items-center justify-center rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-white">
                Volver al inicio
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
