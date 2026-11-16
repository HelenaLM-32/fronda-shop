import { Link } from 'react-router-dom';
import { catalogApi } from '../api';
import { useFetch } from '../lib/useFetch';
import { btnPrimary, container } from '../lib/ui';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';

const discoveryPaths = [
  {
    title: 'Estoy empezando',
    description: 'Plantas de interior fáciles de cuidar para dar los primeros pasos.',
    to: '/tienda?difficulty=EASY&placement=INDOOR',
  },
  {
    title: 'Tengo poca luz',
    description: 'Opciones para rincones donde el sol no llega directamente.',
    to: '/tienda?light=LOW',
  },
  {
    title: 'Vivo con mascotas',
    description: 'Explora plantas indicadas como seguras para perros y gatos.',
    to: '/tienda?petSafe=true',
  },
];

function ProductRow({ title, subtitle, fetcher, linkTo }) {
  const { data, loading, error, reload } = useFetch(fetcher, []);
  return (
    <section className={`${container} mt-14`}>
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-stone-900">{title}</h2>
          <p className="text-sm text-stone-500">{subtitle}</p>
        </div>
        <Link to={linkTo} className="text-sm font-semibold text-emerald-700 hover:underline">
          Ver todo →
        </Link>
      </div>
      {loading && <Spinner />}
      <ErrorBox error={error} onRetry={reload} />
      {data && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {data.content.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <section className={`${container} py-6 sm:py-10`}>
        <div className="relative isolate flex min-h-[430px] items-center overflow-hidden rounded-3xl bg-stone-950 px-6 py-10 sm:min-h-[500px] sm:px-10 sm:py-12 lg:px-14">
          <img
            src="/images/vivero-home.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-stone-950/90 via-stone-950/55 to-stone-950/10" />
          <div className="w-full max-w-2xl text-white">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200 sm:text-sm">
              Plantas para vivirlas
            </p>
            <h1 className="max-w-2xl text-[clamp(2rem,8vw,3.5rem)] font-black leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              Encuentra tu próxima planta
              <br />
              favorita.
            </h1>
            <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <p className="max-w-lg text-base leading-relaxed text-stone-100 sm:text-lg">
                Plantas, macetas y consejos para dar más vida a cada espacio.
              </p>
              <Link
                to="/tienda"
                className={`${btnPrimary} shrink-0 rounded-full px-6 py-3`}
              >
                Explorar la tienda <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ProductRow
        title="Recién llegadas"
        subtitle="Descubre las últimas plantas y accesorios"
        fetcher={() => catalogApi.products({ sort: 'newest', size: 4 })}
        linkTo="/tienda?sort=newest"
      />

      <section className={`${container} mt-8 sm:mt-12`}>
        <div className="mb-5">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">Te ayudamos a elegir</p>
          <h2 className="mt-2 text-2xl font-bold text-stone-900 sm:text-3xl">Encuentra la planta ideal para ti</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {discoveryPaths.map((path) => (
            <Link
              key={path.title}
              to={path.to}
              className="group rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-stone-900 group-hover:text-emerald-800">{path.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{path.description}</p>
              <span className="mt-5 inline-block text-sm font-semibold text-emerald-700">Ver recomendaciones →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className={`${container} mt-12`}>
        <div className="border-t border-stone-200 py-6 text-center">
          <p className="text-sm text-stone-500">¿Te interesa conocer cómo se creó Fronda?</p>
          <Link to="/proyecto" className="mt-2 inline-block text-sm font-semibold text-emerald-700 hover:underline">
            Descubre el proyecto
          </Link>
        </div>
      </section>
    </>
  );
}
