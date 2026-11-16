export default function ErrorBox({ error, onRetry }) {
  if (!error) return null;
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <p>{error.message || String(error)}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 font-semibold underline">
          Reintentar
        </button>
      )}
    </div>
  );
}
