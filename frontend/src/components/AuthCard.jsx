import { card } from '../lib/ui';

export default function AuthCard({ title, children }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <div className={`${card} p-6 sm:p-8`}>
        <h1 className="mb-6 text-center text-2xl font-bold text-stone-900">{title}</h1>
        {children}
      </div>
    </div>
  );
}
