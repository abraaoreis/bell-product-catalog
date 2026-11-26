import { useCallback, useEffect, useState } from 'react';
import { fetchStoreName } from '../../api/catalog';
import { isAbortError } from '../../api/http';

export function useStoreName() {
  const [storeName, setStoreName] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const load = useCallback((signal: AbortSignal) => {
    setErrorMessage(null);

    fetchStoreName(signal)
      .then((response) => {
        if (signal.aborted) {
          return;
        }

        if (
          typeof response.name !== 'string' ||
          response.name.trim().length === 0
        ) {
          setErrorMessage('Store name was missing from the response');
          return;
        }

        setStoreName(response.name);
      })
      .catch((error: unknown) => {
        if (signal.aborted || isAbortError(error)) {
          return;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Failed to load the store name',
        );
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { storeName, errorMessage };
}
