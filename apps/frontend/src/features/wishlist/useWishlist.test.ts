import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addWishlistItem,
  fetchWishlist,
  removeWishlistItem,
} from '../../api/catalog';
import type { Product } from '../../types/product';
import { useWishlist } from './useWishlist';

vi.mock('../../api/catalog', () => ({
  fetchWishlist: vi.fn(),
  addWishlistItem: vi.fn(),
  removeWishlistItem: vi.fn(),
}));

const keyboard: Product = {
  id: 4,
  name: 'Mechanical Keyboard',
  type: 'Electronics',
  price: 129.99,
  image: 'https://example.com/keyboard.jpg',
};

const fetchWishlistMock = vi.mocked(fetchWishlist);
const addWishlistItemMock = vi.mocked(addWishlistItem);
const removeWishlistItemMock = vi.mocked(removeWishlistItem);

describe('useWishlist', () => {
  beforeEach(() => {
    fetchWishlistMock.mockReset();
    addWishlistItemMock.mockReset();
    removeWishlistItemMock.mockReset();
  });

  it('loads the saved products', async () => {
    fetchWishlistMock.mockResolvedValue([keyboard]);
    const { result } = renderHook(() => useWishlist());

    await waitFor(() => expect(result.current.status).toBe('ready'));

    expect(result.current.items).toEqual([keyboard]);
    expect(result.current.ids.has(keyboard.id)).toBe(true);
  });

  it('adds a product and removes it again', async () => {
    fetchWishlistMock.mockResolvedValue([]);
    addWishlistItemMock.mockResolvedValue(keyboard);
    removeWishlistItemMock.mockResolvedValue(undefined);
    const { result } = renderHook(() => useWishlist());

    await waitFor(() => expect(result.current.status).toBe('ready'));

    await act(async () => {
      await result.current.add(keyboard.id);
    });

    expect(result.current.items).toEqual([keyboard]);
    expect(result.current.pendingIds.size).toBe(0);
    expect(addWishlistItemMock).toHaveBeenCalledWith(keyboard.id);

    await act(async () => {
      await result.current.remove(keyboard.id);
    });

    expect(result.current.items).toEqual([]);
    expect(removeWishlistItemMock).toHaveBeenCalledWith(keyboard.id);
  });

  it('keeps the current list and records an error when add fails', async () => {
    fetchWishlistMock.mockResolvedValue([]);
    addWishlistItemMock.mockRejectedValue(
      new Error('Product 4 is already in the wishlist'),
    );
    const { result } = renderHook(() => useWishlist());

    await waitFor(() => expect(result.current.status).toBe('ready'));

    await act(async () => {
      await result.current.add(keyboard.id);
    });

    expect(result.current.items).toEqual([]);
    expect(result.current.actionError).toBe(
      'Product 4 is already in the wishlist',
    );
    expect(result.current.pendingIds.size).toBe(0);

    act(() => result.current.dismissActionError());
    expect(result.current.actionError).toBeNull();
  });

  it('opens and closes the wishlist', async () => {
    fetchWishlistMock.mockResolvedValue([]);
    const { result } = renderHook(() => useWishlist());

    await waitFor(() => expect(result.current.status).toBe('ready'));

    act(() => result.current.open());
    expect(result.current.isOpen).toBe(true);

    act(() => result.current.close());
    expect(result.current.isOpen).toBe(false);
  });

  it('reports a load error and replaces it after retry', async () => {
    fetchWishlistMock
      .mockRejectedValueOnce(new Error('Wishlist unavailable'))
      .mockResolvedValueOnce([keyboard]);
    const { result } = renderHook(() => useWishlist());

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.loadError).toBe('Wishlist unavailable');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.items).toEqual([keyboard]);
    expect(result.current.loadError).toBeNull();
  });
});
