import { useToastStore } from '../store/toastStore';

export default function Toasts() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={`cursor-pointer rounded-lg px-4 py-3 text-sm shadow-lg ${
            t.type === 'error' ? 'bg-red-700 text-white' : 'bg-emerald-800 text-white'
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
