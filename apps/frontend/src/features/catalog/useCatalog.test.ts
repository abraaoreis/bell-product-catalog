import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchProducts } from '../../api/catalog';
import type { Product } from '../../types/product';
import { SEARCH_DEBOUNCE_MS, useCatalog } from './useCatalog';

vi.mock('../../api/catalog', () => ({
  fetchProducts: vi.fn(),
}));

const products: Product[] = [
  {
    id: 1,
    name: 'Clean Code',
    type: 'Books',
    price: 34.99,
    image: 'https://example.com/clean.jpg',
  },
  {
    id: 2,
    name: 'Mechanical Keyboard',
    type: 'Electronics',
    price: 129.99,
    image: 'https://example.com/keyboard.jpg',
  },
];

const fetchProductsMock = vi.mocked(fetchProducts);

describe('useCatalog', () => {
  beforeEach(() => {
    fetchProductsMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads products and filters them by type and search', async () => {
    fetchProductsMock.mockResolvedValue(products);
    const { result } = renderHook(() => useCatalog());

    await waitFor(() => expect(result.current.status).toBe('ready'));

    expect(result.current.products).toEqual(products);
    expect(result.current.types).toEqual(['Books', 'Electronics']);
    expect(result.current.filteredProducts).toEqual(products);

    act(() => result.current.setTypeFilter('Electronics'));
    expect(result.current.filteredProducts).toEqual([products[1]]);

    vi.useFakeTimers();
    act(() => result.current.setSearch('missing'));
    expect(result.current.search).toBe('missing');
    expect(result.current.filteredProducts).toEqual([products[1]]);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS);
    });

    expect(result.current.filteredProducts).toEqual([]);
  });

  it('reports a load error and loads the catalog on retry', async () => {
    fetchProductsMock
      .mockRejectedValueOnce(new Error('Catalog unavailable'))
      .mockResolvedValueOnce(products);
    const { result } = renderHook(() => useCatalog());

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Catalog unavailable');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.products).toEqual(products);
    expect(result.current.errorMessage).toBeNull();
  });
});
