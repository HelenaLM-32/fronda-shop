import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { toast } from '../store/toastStore';

/** Devuelve una función que guarda la nueva sesión y vuelve a la página a la que se dirigía el usuario. */
export function useAuthFlow() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);

  const next = params.get('next');
  // Solo rutas del mismo sitio: nunca redirige a una dirección proporcionada en la URL.
  const destination = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';

  return (session) => {
    setSession(session);
    toast.success(`¡Hola, ${session.user.name.split(' ')[0]}!`);
    navigate(destination, { replace: true });
  };
}
