import { Link } from 'react-router-dom';
import { btnPrimary, container } from '../lib/ui';

export default function NotFound() {
  return (
    <div className={`${container} py-24 text-center`}>
      <h1 className="text-3xl font-bold">Esta página se ha marchitado</h1>
      <p className="mt-2 text-stone-500">No encontramos lo que buscas.</p>
      <Link to="/" className={`${btnPrimary} mt-6`}>
        Volver al inicio
      </Link>
    </div>
  );
}
