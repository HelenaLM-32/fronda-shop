import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../api';
import { useAuthFlow } from '../lib/useAuthFlow';
import { btnPrimary, input, label } from '../lib/ui';
import AuthCard from '../components/AuthCard';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Register() {
  const [params] = useSearchParams();
  const finish = useAuthFlow();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return setError('Escribe tu nombre.');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Escribe un email válido.');
    if (form.password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
    setBusy(true);
    setError('');
    try {
      finish(await authApi.register(form.name.trim(), form.email.trim(), form.password));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  const withGoogle = async (credential) => {
    setError('');
    try {
      finish(await authApi.google(credential));
    } catch (e) {
      setError(e.message);
    }
  };

  const next = params.get('next');
  const loginLink = next ? `/login?next=${encodeURIComponent(next)}` : '/login';

  return (
    <AuthCard title="Crear una cuenta">


      <p className="mt-1 text-xs text-stone-500">
        Este proyecto es una demostración ficticia. Puedes crear una cuenta con datos inventados y simular el proceso de compra de la misma forma. No introduzcas información personal real.
      </p>


      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className={label}>
            Nombre
          </label>
          <input id="name" autoComplete="name" className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label htmlFor="email" className={label}>
            Email
          </label>
          <input id="email" type="email" autoComplete="email" className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label htmlFor="password" className={label}>
            Contraseña
          </label>
          <input id="password" type="password" autoComplete="new-password" className={input} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <p className="mt-1 text-xs text-stone-500">Mínimo 8 caracteres.</p>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <button type="submit" className={`${btnPrimary} w-full`} disabled={busy}>
          {busy ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs uppercase text-stone-400">
        <span className="h-px flex-1 bg-stone-200" /> o <span className="h-px flex-1 bg-stone-200" />
      </div>
      <GoogleSignInButton onCredential={withGoogle} onError={setError} />

      <p className="mt-6 text-center text-sm text-stone-600">
        ¿Ya tienes cuenta?{' '}
        <Link to={loginLink} className="font-semibold text-emerald-700 hover:underline">
          Entrar
        </Link>
      </p>
    </AuthCard>
  );
}
