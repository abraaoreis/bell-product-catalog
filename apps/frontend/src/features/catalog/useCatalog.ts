import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchProducts } from '../../api/catalog';
import { isAbortError } from '../../api/http';
import { debounce } from '../../utils/debounce';
import type { Product } from '../../types/product';
import { collectProductTypes, filterProducts } from './filter-products';

export type LoadStatus = 'loading' | 'ready' | 'error';

export const SEARCH_DEBOUNCE_MS = 300;

export function useCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearchValue] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const applySearch = useMemo(
    () =>
      debounce((value: string) => {
        setAppliedSearch(value);
      }, SEARCH_DEBOUNCE_MS),
    [],
  );

  useEffect(() => () => applySearch.cancel(), [applySearch]);

  const setSearch = useCallback(
    (value: string) => {
      setSearchValue(value);
      applySearch(value);
    },
    [applySearch],
  );

  const retry = useCallback(() => {
    setRequestId((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setStatus('loading');
    setErrorMessage(null);

    fetchProducts(controller.signal)
      .then((nextProducts) => {
        setProducts(nextProducts);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) {
          return;
        }

        setStatus('error');
        setErrorMessage(
          error instanceof Error ? error.message : 'Failed to load products',
        );
      });

    return () => controller.abort();
  }, [requestId]);

  const filteredProducts = useMemo(
    () => filterProducts(products, typeFilter, appliedSearch),
    [products, typeFilter, appliedSearch],
  );

  const types = useMemo(() => collectProductTypes(products), [products]);

  return {
    products,
    filteredProducts,
    types,
    typeFilter,
    search,
    status,
    errorMessage,
    setTypeFilter,
    setSearch,
    retry,
  };
}
