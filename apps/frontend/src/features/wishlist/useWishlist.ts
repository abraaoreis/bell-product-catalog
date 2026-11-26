import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addWishlistItem,
  fetchWishlist,
  removeWishlistItem,
} from '../../api/catalog';
import { isAbortError } from '../../api/http';
import type { Product } from '../../types/product';
import type { LoadStatus } from '../catalog/useCatalog';

export function useWishlist() {
  const [items, setItems] = useState<Product[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(new Set());
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setRequestId((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setStatus('loading');
    setLoadError(null);

    fetchWishlist(controller.signal)
      .then((nextItems) => {
        setItems(nextItems);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) {
          return;
        }

        setStatus('error');
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Failed to load the wishlist',
        );
      });

    return () => controller.abort();
  }, [requestId]);

  const ids = useMemo(() => new Set(items.map((item) => item.id)), [items]);

  const setPending = useCallback((productId: number, pending: boolean) => {
    setPendingIds((current) => {
      const next = new Set(current);

      if (pending) {
        next.add(productId);
      } else {
        next.delete(productId);
      }

      return next;
    });
  }, []);

  const add = useCallback(
    async (productId: number) => {
      setActionError(null);
      setPending(productId, true);

      try {
        const product = await addWishlistItem(productId);
        setItems((current) =>
          current.some((item) => item.id === product.id)
            ? current
            : [...current, product],
        );
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : 'Failed to update the wishlist',
        );
      } finally {
        setPending(productId, false);
      }
    },
    [setPending],
  );

  const remove = useCallback(
    async (productId: number) => {
      setActionError(null);
      setPending(productId, true);

      try {
        await removeWishlistItem(productId);
        setItems((current) => current.filter((item) => item.id !== productId));
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : 'Failed to update the wishlist',
        );
      } finally {
        setPending(productId, false);
      }
    },
    [setPending],
  );

  return {
    items,
    ids,
    status,
    loadError,
    actionError,
    isOpen,
    pendingIds,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    add,
    remove,
    retry,
    dismissActionError: () => setActionError(null),
  };
}
