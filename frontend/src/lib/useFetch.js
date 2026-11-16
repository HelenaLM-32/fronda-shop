import { useEffect, useState } from 'react';

/** Ejecuta una función asíncrona cada vez que cambian las dependencias. Cancela las solicitudes obsoletas. */
export function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn(controller.signal)
      .then((data) => active && setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name === 'AbortError' || !active) return;
        setState({ data: null, error, loading: false });
      });
    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
